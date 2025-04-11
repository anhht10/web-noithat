<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\User;
use App\Models\Order;
use App\Models\Product;
use App\Models\OrderItem;
use App\Models\ProductColor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use App\Events\Admin\Order\UpdateChannelEvent;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Carbon\Carbon;
use App\Mail\OrderCreated;
use Illuminate\Support\Facades\Mail;
use App\Mail\OrderStatusChanged;
use App\Mail\OrderUpdated;

class OrderController extends BaseController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Order::query();

        if($request->has('sort_field') && $request->sort_field !== null) {
            $sort = 'asc';
            if($request->has('sort') && $request->sort !== null) {
                $sort = $request->sort;
            }

            $query->orderBy($request->sort_field, $sort);
        }

        $orders = $query->with(['items', 'user'])->paginate($request->query('limit') ? $request->query('limit') : Order::count());

        $meta = [
            'from' => $orders->firstItem(),
            'to' => $orders->lastItem(),
            'current_page' => $orders->currentPage(),
            'last_page' => $orders->lastPage(),
            'per_page' => $orders->perPage(),
            'total' => $orders->total(),
        ];

        $data = $orders->map(function ($order) {
            $totalQuantity = $order->items->sum('quantity');
            return [
                'id' => $order->id,
                'user' => [
                    'id' => $order->user->id,
                    'name' => $order->user->name,
                    'email' => $order->user->email,
                    'avatar' => $order->user->avatar,
                ],
                'total_price' => $order->total_price,
                'shipping_address' => $order->shipping_address,
                'status' => $order->status,
                'total_quantity' => $totalQuantity,
                'created_at' => $order->created_at,
                'updated_at' => $order->updated_at,
                'coordinate' => $order->coordinate,
            ];
        });

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }
    
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id'           => 'required|integer|exists:users,id',
            'status'            => 'required|string|in:pending,processing,completed,canceled',
            'shipping_address'  => 'required|string',
            'phone_number'      => 'required|string',

            'items'             => 'required|array', 
            'items.*.product_id'=> 'required|integer|exists:products,id', 
            'items.*.quantity'  => 'required|integer|min:1', 
            'items.*.color_id'  => 'required|integer|exists:colors,id', 
            'items.*.note'      => 'string', 
        ]);
    
        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        DB::beginTransaction();
        try {
            $order = Order::create([
                'user_id' => $request->input('user_id'),
                'status' => $request->input('status'),
                'total_price' => 0, 
                'shipping_address' => $request->input('shipping_address'),
                'phone_number' => $request->input('phone_number'),
            ]);

            $totalPrice = 0;
            $orderItems = [];

            $items = $validator->validated()['items'];

            foreach ($items as $item) {
                $product = ProductColor::where('product_id', $item['product_id'])->where('color_id', $item['color_id'])->first();
                if(!$product) {
                    throw new \Exception("Not found product, id: ".$item['product_id']. ", color id: ". $item['color_id']);
                }

                $qty = $product['quantity'] - $item['quantity'];
                if($qty < 0) {
                    throw new \Exception("Insufficient product: ".$item['product_id']. ", color id: ". $item['color_id']. ", quantity: ". $product['quantity']);
                }

                $price = $product->products->price;
                $discount = $product->products->discount ?? 0;
                $priceAfterDiscount = $price - ($price * $discount / 100);
                $itemTotal = $priceAfterDiscount * $item['quantity'];
                $totalPrice += $itemTotal;

                $orderItem = OrderItem::create([
                    'order_id'  => $order->id,
                    'product_id'=> $item['product_id'],
                    'quantity'  => $item['quantity'],
                    'price'     => $price,
                    'discount'  => $discount,
                    'color_id'  => $item['color_id'] ?? null,
                    'note'      => $item['note'] ?? null,
                ]);

                $product->quantity = $qty;
                $product->save();

                $orderItems[] = [
                    'id'        => $orderItem->id,
                    'price'     => $price,
                    'quantity'  => $item['quantity'],
                    'discount'  => $discount,
                    'total'     => $itemTotal,
                    'color_id'  => $orderItem->color_id,
                    'note'      => $orderItem->note,
                ];
            }
            $order->update(['total_price' => $totalPrice]);

            DB::commit();
            
            $emailOrderItems = $order->items()->with(['product', 'color'])->get()->map(function ($orderItem) {
                return [
                    'id'            => $orderItem->id,
                    'product_id'    => $orderItem->product_id,
                    'product_name'  => $orderItem->product->name,
                    'price'         => $orderItem->price,
                    'quantity'      => $orderItem->quantity,
                    'discount'      => $orderItem->discount,
                    'total'         => $orderItem->price * $orderItem->quantity * (1 - $orderItem->discount / 100),
                    'color_id'      => $orderItem->color_id,
                    'color_name'    => $orderItem->color->name,
                    'note'          => $orderItem->note,
                ];
            });
            $emailOrder = clone $order;
            $emailOrder['items'] = $emailOrderItems;

            // Gửi email xác nhận đơn hàng cập nhật
            Mail::to($order->user->email)->send(new OrderCreated($emailOrder));
            $order['items'] = $orderItems;
            return $this->sendResponse($order, 'Store successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError($e->getMessage());
           
        }    
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        try {
            $order = Order::with(['items', 'user'])->findOrFail($id);
            $items = $order->items->map(function ($item) {
                $product = $item->product;
                $color = $item->color;
                $prdColor = ProductColor::select('id', 'product_id', 'color_id', 'images')->where('product_id', $item->product_id)->where('color_id', $item->color_id)->first();

                $quantity = $item->quantity;

                $prdPrice = $product->price;
                $prdDiscount = $product->discount ?? 0;
                $totalCurrent = $quantity * ($prdPrice - (($prdPrice * $prdDiscount) / 100));

                $discountAtOrder = $item->discount ?? 0;
                $priceAtOrder = $item->price ?? $prdPrice;
                $totalAtOrder = $quantity * ($priceAtOrder - (($priceAtOrder * $discountAtOrder) / 100));

                $item = [
                    "id"                => $item->id,
                    "product_id"        => $product->id,
                    "product_name"      => $product->name,
                    "product_slug"      => $product->slug,
                    "product_images"    => $prdColor->images,
                    "quantity"          => $item->quantity,
                    "color_id"          => $item->color_id,
                    "color"             => $color,
                    "price_at_order"    => $priceAtOrder,
                    "discount_at_order" => $discountAtOrder,
                    "total_at_order"    => $totalAtOrder,
                    "price"             => $prdPrice,
                    "discount"          => $prdDiscount,
                    "total"             => $totalCurrent,
                    "note"              => $item->note,

                ];
                return $item;
            });

            $user = $order->user;

            $response = [
                'id' => $order->id,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'avatar' => $user->avatar,
                ],
                'total_price' => $order->total_price,
                'status' => $order->status,
                'shipping_address' => $order->shipping_address,
                'phone_number' => $order->phone_number,
                'items' => $items,
                'created_at' => $order->created_at,
                'updated_at' => $order->updated_at
            ];
            return $this->sendResponse($response, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }   
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'user_id'           => 'integer|exists:users,id',
            'status'            => 'string|in:pending,processing,completed,canceled,returned,failed',
            'shipping_address'  => 'string',
            'phone_number'      => 'string',

            'items'             => 'required|array', // Validate that items is a valid JSON string
            'items.*.id'        => 'integer', 
            'items.*.product_id'=> 'required|integer|exists:products,id', 
            'items.*.quantity'  => 'required|integer|min:1',
            'items.*.f_quantity'=> 'integer',
            'items.*.color_id'  => 'required|integer|exists:colors,id', 
            'items.*.price'     => 'required|numeric|min:0',
            'items.*.discount'  => 'required|numeric|min:0|max:100',
            'items.*.note'      => 'nullable|string',
            'items.*.action'    => 'required|string|in:update,delete,create,update_prd',

        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        DB::beginTransaction();
        try {
            $order = Order::findOrFail($id);

            $od = $validator->validated();
            $items = $validator->validated()['items'];

            $totalPrice = 0;
            $orderItems = [];

            foreach ($items as $item) {
                $product = ProductColor::where('product_id', $item['product_id'])->where('color_id', $item['color_id'])->first();
                if(!$product) {
                    throw new \Exception("Not found product, id: ".$item['product_id']. ", color id: ". $item['color_id']);
                }
                $qty;
                
                if($item["action"] === 'update') {
                    $priceAfterDiscount = $item['price'] - ($item['price'] * $item['discount'] / 100);
                    $itemTotal = $priceAfterDiscount * $item['quantity'];
                    $totalPrice += $itemTotal;

                    $qty = $product['quantity'] - ($item['quantity'] - $item['f_quantity']);

                    if($qty < 0) {
                        throw new \Exception("Insufficient product: ".$item['product_id']. ", color id: ". $item['color_id']. ", quantity: ". $product['quantity']);
                    }

                    $orderItem = OrderItem::findOrFail($item['id']);

                    $orderItem->update($item);
                    if (!$orderItem) {
                        throw new \Exception('Failed to update order items');
                    }

                    $orderItems[] = [
                        'id' => $orderItem->id,
                        'price' => $item['price'],
                        'quantity' => $item['quantity'],
                        'discount' => $item['discount'],
                        'total' => $itemTotal,
                        'color_id' => $orderItem->color_id,
                        'note' => $orderItem->note,
                    ];
                } else if ($item["action"] === 'create') {
                    $priceAfterDiscount = $item['price'] - ($item['price'] * $item['discount'] / 100);
                    $itemTotal = $priceAfterDiscount * $item['quantity'];
                    $totalPrice += $itemTotal;
                    
                    $qty = $product['quantity'] - $item['quantity'];
                    if($qty < 0) {
                        throw new \Exception("Insufficient product: ".$item['product_id']. ", color id: ". $item['color_id']. ", quantity: ". $product['quantity']);
                    }
                    $orderItem = OrderItem::create([
                        'order_id'      => $order->id,
                        'product_id'    => $item['product_id'],
                        'quantity'      => $item['quantity'],
                        'price'         => $item['price'],
                        'discount'      => $item['discount'],
                        'color_id'      => $item['color_id'] ?? null,
                        'note'          => $item['note'] ?? null,
                    ]);

                    $orderItems[] = [
                        'id' => $orderItem->id,
                        'price' => $item['price'],
                        'quantity' => $item['quantity'],
                        'discount' => $item['discount'],
                        'total' => $itemTotal,
                        'color_id' => $orderItem->color_id,
                        'note' => $orderItem->note,
                    ];
                } else if($item["action"] === 'delete') {
                    $qty = $product['quantity'] + $item['f_quantity'];
                    OrderItem::destroy($item['id']);
                } else {
                    $qty = $product['quantity'] + $item['f_quantity'];
                }

                $product->quantity = $qty;
                $product->save();
            }
            $od['total_price'] = $totalPrice;
            $order->update($od);

            DB::commit();
            $emailOrderItems = $order->items()->with(['product', 'color'])->get()->map(function ($orderItem) {
                return [
                    'id'            => $orderItem->id,
                    'product_id'    => $orderItem->product_id,
                    'product_name'  => $orderItem->product->name,
                    'price'         => $orderItem->price,
                    'quantity'      => $orderItem->quantity,
                    'discount'      => $orderItem->discount,
                    'total'         => $orderItem->price * $orderItem->quantity * (1 - $orderItem->discount / 100),
                    'color_id'      => $orderItem->color_id,
                    'color_name'    => $orderItem->color->name,
                    'note'          => $orderItem->note,
                ];
            });
            $emailOrder = clone $order;
            $emailOrder['items'] = $emailOrderItems;

            // Gửi email xác nhận đơn hàng cập nhật
            Mail::to($order->user->email)->send(new OrderUpdated($emailOrder));
            $order['items'] = $orderItems;
            return $this->sendResponse($order, 'Update successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError($e->getMessage());
           
        }
    }

    /**
     * Update the status of the specified resource in storage.
     */
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:pending,processing,completed,canceled,returned,failed',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        DB::beginTransaction();
        try {
            $order = Order::findOrFail($id);
            $items = $order->items;
            
            if($order->status == "canceled" && $request->input('status') != "canceled") {
                foreach($items as $item) {
                    $product = ProductColor::where('product_id', $item['product_id'])->where('color_id', $item['color_id'])->first();

                    $qty = $product['quantity'] - $item['quantity'];

                    if($qty < 0) {
                        throw new \Exception("Insufficient product: ".$item['product_id']. ", color id: ". $item['color_id']. ", quantity: ". $product['quantity']);
                    }

                    $product->quantity = $qty;
                    $product->save();
                }
            } else if($order->status != 'canceled' && $request->input('status') == "canceled") {
                foreach($items as $item) {
                    $product = ProductColor::where('product_id', $item['product_id'])->where('color_id', $item['color_id'])->first();

                    $qty = $product['quantity'] + $item['quantity'];

                    $product->quantity = $qty;
                    $product->save();
                }
            }

            $order->update(['status' => $request->input('status')]);

            DB::commit();
            if (in_array($order->status, ['canceled', 'completed', 'returned', 'failed'])) {
                Mail::to($order->user->email)->send(new OrderStatusChanged($order));
            }
            event(new UpdateChannelEvent($order));
            
            return $this->sendResponse($order, 'Updated successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function statistics()
    {
        // Lấy tất cả các ngày có đơn hàng và tính toán revenue, expenses, và profit cho từng ngày dựa trên ngày cập nhật gần nhất
        $statistics = Order::select(
            DB::raw('DATE(updated_at) as date'),
            DB::raw('SUM(CASE WHEN status = "completed" THEN total_price ELSE 0 END) as revenue'),
            DB::raw('SUM(CASE WHEN status = "return" THEN total_price ELSE 0 END) as expenses')
        )
        ->groupBy(DB::raw('DATE(updated_at)'))
        ->orderBy(DB::raw('DATE(updated_at)'), 'asc')
        ->get()
        ->map(function ($stat) {
            $stat->date = Carbon::parse($stat->date)->endOfDay()->format('Y-m-d\TH:i:s\Z');
            $stat->revenue = (float) $stat->revenue;
            $stat->expenses = (float) $stat->expenses;
            $stat->profit = $stat->revenue - $stat->expenses;
            return $stat;
        });

    // Tính tổng revenue, expenses, và profit
    $totalRevenue = $statistics->sum('revenue');
    $totalExpenses = $statistics->sum('expenses');
    $totalProfit = $statistics->sum('profit');

    $total = [
        'revenue' => $totalRevenue,
        'expenses' => $totalExpenses,
        'profit' => $totalProfit,
    ];

    // Cấu trúc phản hồi
    $response = [
        'total' => $total,
        'details' => $statistics->map(function ($stat) {
            return [
                'date' => $stat->date,
                'data' => [
                    'revenue' => $stat->revenue,
                    'expenses' => $stat->expenses,
                    'profit' => $stat->profit,
                ],
            ];
        }),
    ];
    
        return $this->sendResponse($response, 'Get all successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $result = Order::destroy($id);
        return $this->sendResponse($result, 'Delete successfully');
    }

    public function deleteMulty(Request $request) {
        $ids = $request->ids;

        $result = Order::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');
    }
}