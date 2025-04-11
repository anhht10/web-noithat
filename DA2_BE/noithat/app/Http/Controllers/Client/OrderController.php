<?php

namespace App\Http\Controllers\Client;

use Validator;
use Carbon\Carbon;
use App\Models\User;
use App\Models\Order;
use App\Models\Product;
use App\Models\OrderItem;
use App\Models\Color;
use Illuminate\Support\Str;
use App\Models\ProductColor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use App\Events\Client\Order\UpdateOrderEvent;
use App\Events\Client\Order\AddOrderChannelEvent;
use Illuminate\Support\Facades\Mail;
use App\Mail\OrderStatusChanged;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use App\Mail\OrderUpdated;
use App\Mail\OrderCreated;

class OrderController extends BaseController
{
    /**
     * Display a listing of the resource.
     */

     public function orderByUser(Request $request,$id)
     {
        $query  = Order::with('user')
            ->where('user_id', $id);

        $conditions = [
            'status'        => '=',
            'price'         => '=',
            'discount'      => '=',
            'rg_price'      => 'range',
            'rg_discount'   => 'range',
        ];
             
        foreach($conditions as $field => $cond) {
            if($request->has($field) && $request->$field !== null) {
                if($cond === 'like' || $cond === 'likes') {
                    $query->where($field, 'LIKE', '%' . $request->$field . '%');
                    $query->orWhere('slug', 'LIKE', '%' . $request->$field . '%');
                } else if ($cond === 'range') {
                    $c = str_replace('rg_', '', $field);
                    $e = preg_split('/\|+/', $request->$field);
                    if(isset($e[1])) {
                        if(is_numeric($e[0]) && is_numeric($e[1])) {
                            if($e[0] <= $e[1]) {
                                $query->whereBetween($c, [$e[0], $e[1]]);
                            } else {
                                $query->where(function($query) use ($c, $e) {
                                    $query->where($c, '>=', $e[0])
                                          ->orWhere($c, '<=', $e[1]);
                                });
                            }
                        } else {
                            if(is_numeric($e[0])) {
                                $query->where($c, '>=', $e[0]);
                            } else if (is_numeric($e[1])) {
                                $query->where($c, '<=', $e[1]);
                            }
                        } 
                    } else {
                        if(is_numeric($e[0])) {
                            $query->where($c, '>=', $e[0]);
                        }
                    }

                } else {
                    $query->where($field, $cond , $request->$field);    
                }
            }
        }

        $orders = $query->paginate(10);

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
                'user_id' => $order->user_id,
                'total_price' => $order->total_price,
                'status' => $order->status,
                'total_quantity' => $totalQuantity,
                'created_at' => $order->created_at,
                'updated_at' => $order->updated_at,
                'shipping_address' => $order->shipping_address,
                'phone_number' => $order->phone_number,
            ];
        });
 
        return $this->sendResponse($data, 'Get all successfully', $meta);
     }

    public function store(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status'            => 'required|string|in:pending,processing,completed,canceled',
            'shipping_address'  => 'required|string',
            'phone_number'      => 'required|string',
            'coordinate'        => 'required|array', 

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
                'user_id' => $id,
                'status' => $request->input('status'),
                'total_price' => 0, 
                'shipping_address' => $request->input('shipping_address'),
                'phone_number' => $request->input('phone_number'),
                'coordinate' => $request->input('coordinate'),
            ]);

            $totalPrice = 0;
            $orderItems = [];
            $emailOrderItems = [];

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
                $EmailProduct = Product::where('id', $item['product_id'])->first();
                $EmailColor = Color::where('id', $item['color_id'])->first();
                $emailOrderItems[] = [
                    'id'            => $orderItem->id,
                    'product_id'    => $item['product_id'],
                    'product_name'  => $EmailProduct->name,
                    'price'         => $price,
                    'quantity'      => $item['quantity'],
                    'discount'      => $discount,
                    'total'         => $itemTotal,
                    'color_id'      => $orderItem->color_id,
                    'color_name'    => $EmailColor->name,
                    'note'          => $orderItem->note,
                ];
            }
            $order->update(['total_price' => $totalPrice]);
            DB::commit();
            $emailOrder = clone $order;
            $emailOrder['items'] = $emailOrderItems;
            Mail::to($order->user->email)->send(new OrderCreated($emailOrder));
            $order['items'] = $orderItems;
            $order->user;
            event(new AddOrderChannelEvent($id, $order));
            return $this->sendResponse($order, 'Store successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError($e->getMessage());
           
        }    
    }

    /**
     * Display the specified resource.
     */
    public function show($id, $orderID)
    {
        try {
            $order = Order::with(['items', 'user'])->findOrFail($orderID);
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
                'user_id: ' => $user->id,
                'total_price' => $order->total_price,
                'status' => $order->status,
                'shipping_address' => $order->shipping_address,
                'coordinate' => $order->coordinate,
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
    public function update(Request $request, $id, $orderID)
    {
        $validator = Validator::make($request->all(), [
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
            $order = Order::findOrFail($orderID);

            $od = $validator->validated();
            $items = $validator->validated()['items'];

            $totalPrice = 0;
            $orderItems = [];


            foreach ($items as $item) {
                $product = ProductColor::where('product_id', $item['product_id'])->where('color_id', $item['color_id'])->first();
                if (!$product) {
                    throw new \Exception("Not found product, id: " . $item['product_id'] . ", color id: " . $item['color_id']);
                }
                $qty;

                if ($item["action"] === 'update') {
                    $priceAfterDiscount = $item['price'] - ($item['price'] * $item['discount'] / 100);
                    $itemTotal = $priceAfterDiscount * $item['quantity'];
                    $totalPrice += $itemTotal;

                    $qty = $product['quantity'] - ($item['quantity'] - $item['f_quantity']);

                    if ($qty < 0) {
                        throw new \Exception("Insufficient product: " . $item['product_id'] . ", color id: " . $item['color_id'] . ", quantity: " . $product['quantity']);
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
                    if ($qty < 0) {
                        throw new \Exception("Insufficient product: " . $item['product_id'] . ", color id: " . $item['color_id'] . ", quantity: " . $product['quantity']);
                    }
                    $orderItem = OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $item['product_id'],
                        'quantity' => $item['quantity'],
                        'price' => $item['price'],
                        'discount' => $item['discount'],
                        'color_id' => $item['color_id'] ?? null,
                        'note' => $item['note'] ?? null,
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
                } else if ($item["action"] === 'delete') {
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
            $order['items'] = $orderItems;
            $emailOrder['items'] = $emailOrderItems;

            // Gửi email xác nhận đơn hàng cập nhật
            Mail::to($order->user->email)->send(new OrderUpdated($emailOrder));
            return $this->sendResponse($order, 'Update successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError($e->getMessage());
        }
    }
    /**
     * Update the status of the specified resource in storage.
     */
    public function updateStatus(Request $request,$id, $orderId)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:pending,processing,completed,canceled,returned,failed',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        DB::beginTransaction();
        try {
            $order = Order::findOrFail($orderId);
            $items = $order->items;
            
            if($order->status === 'proccessing' || $order->status === "completed") {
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
            event(new UpdateOrderEvent($id, $orderId));
            
            return $this->sendResponse($order, 'Updated successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function createPayment(Request $request, $id, $orderId)
    {
        $validator = Validator::make($request->all(), [
            'total' => 'required|numeric|min:0',
            'bank_code' => 'nullable|string',
            'order_info' => 'required|string|max:255',
            'return_url' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        // $vnp_BankCode = $request->input('bank_code', 'NCB');
        // if (empty($vnp_BankCode)) {
            // $vnp_BankCode = 'NCB';
        // }

        $vnp_TmnCode = config('services.vnpay.tmn_code');
        $vnp_HashSecret = config('services.vnpay.hash_secret');
        $vnp_Url = config('services.vnpay.url');
        $vnp_Returnurl = $request->input('return_url') ;
        $vnp_TxnRef = $orderId.'_'.Str::random(8);
        $vnp_OrderType = 'billpayment';
        $vnp_Amount = $request->total * 100;
        $vnp_Locale = 'vn';
        $vnp_IpAddr = $request->ip();

        $vnp_OrderInfo = $request->input('order_info');
        $timezone = 'Asia/Ho_Chi_Minh';
        $currentTime = Carbon::now($timezone);
        $vnp_CreateDate = $currentTime->format('YmdHis');
        $expireDate = $currentTime->copy()->addMinutes(15)->format('YmdHis');

        $inputData = array(
            "vnp_Version" => "2.1.0",
            "vnp_TmnCode" => $vnp_TmnCode,
            "vnp_Amount" => $vnp_Amount,
            "vnp_Command" => "pay",
            "vnp_CreateDate" => $vnp_CreateDate,
            "vnp_CurrCode" => "VND",
            "vnp_IpAddr" => $vnp_IpAddr,
            "vnp_Locale" => $vnp_Locale,
            "vnp_OrderType" => $vnp_OrderType,
            "vnp_ReturnUrl" => $vnp_Returnurl,
            "vnp_TxnRef" => $vnp_TxnRef,
            "vnp_OrderInfo"  => $vnp_OrderInfo, 
            "vnp_ExpireDate" => $expireDate,     
        );

        if (isset($vnp_BankCode) && $vnp_BankCode != "") {
            $inputData['vnp_BankCode'] = $vnp_BankCode;
        }

        
        //var_dump($inputData);
        ksort($inputData);
        $query = "";
        $i = 0;
        $hashdata = "";
        foreach ($inputData as $key => $value) {
            if ($i == 1) {
                $hashdata .= '&' . urlencode($key) . "=" . urlencode($value);
            } else {
                $hashdata .= urlencode($key) . "=" . urlencode($value);
                $i = 1;
            }
            $query .= urlencode($key) . "=" . urlencode($value) . '&';
        }
        
        $vnp_Url = $vnp_Url . "?" . $query;
        if (isset($vnp_HashSecret)) {
            $vnpSecureHash =   hash_hmac('sha512', $hashdata, $vnp_HashSecret);//  
            $vnp_Url .= 'vnp_SecureHash=' . $vnpSecureHash;
        }
        
        $returnData = array('code' => '00'
        , 'message' => 'success'
        , 'data' => $vnp_Url);
        if (isset($_POST['redirect'])) {
            header('Location: ' . $vnp_Url);
            die();
        } else {
            // return redirect()->away($vnp_Url);
            return $this->sendResponse($vnp_Url, 'Updated successfully');
        }    
    }

    public function handleReturn(Request $request, $id)
    {
        $iduser = $id;
        $vnp_HashSecret = config('services.vnpay.hash_secret');
        $inputData = array();
        foreach ($request->all() as $key => $value) {
            if (substr($key, 0, 4) == "vnp_") {
                $inputData[$key] = $value;
            }
        }

        // return $this->sendResponse([$inputData], 'Payment successfully');

        // return $this->sendResponse($inputData, 'Updated successfully');

        $vnp_SecureHash = $inputData['vnp_SecureHash'];
        unset($inputData['vnp_SecureHash']);
        ksort($inputData);
        $hashData = "";
        $i = 0;
        foreach ($inputData as $key => $value) {
            if ($i == 1) {
                $hashData .= '&' . $key . "=" . $value;
            } else {
                $hashData .= $key . "=" . $value;
                $i = 1;
            }
        }

        $expl = explode('_', $inputData['vnp_TxnRef']);
        $id = $expl[0];
        
        $secureHash = hash_hmac('sha512', $hashData, $vnp_HashSecret);
        // return $this->sendResponse([$inputData,$secureHash,$vnp_SecureHash], 'Payment successfully');

        if ($secureHash == $vnp_SecureHash) {
            if ($inputData['vnp_ResponseCode'] == '00') {
                $order = Order::with(['items'])->findOrFail($id);
                $order->update(['status' => 'completed']);
                $order->user;
                event(new UpdateOrderEvent($iduser, $order));

                return $this->sendResponse($order, 'Updated successfully');
                // return $this->sendResponse($order, 'Payment successfully');
            } else {
                $this->updateQtyPrdAndUpdateStatus($iduser, $id);
                return $this->sendError('Payment failed');
            }
        } else {
            $this->updateQtyPrdAndUpdateStatus($iduser, $id);
            // return $this->sendResponse([3], 'Updated successfully');
            return $this->sendError('Invalid signature');
        }
    }

    public function calculateSecureHash(Request $request)
    {
        $vnp_HashSecret = env('VNPAY_HASH_SECRET');
        $inputData = [];

        foreach ($request->all() as $key => $value) {
            if (substr($key, 0, 4) === "vnp_") {
                $inputData[$key] = $value;
            }
        }

        // Loại bỏ vnp_SecureHash nếu có
        unset($inputData['vnp_SecureHash']);

        // Sắp xếp theo thứ tự chữ cái tăng dần
        ksort($inputData);

        // Tạo chuỗi dữ liệu
        $hashData = "";
        $i = 0;
        foreach ($inputData as $key => $value) {
            if ($i == 1) {
                $hashData .= '&' . $key . "=" . $value;
            } else {
                $hashData .= $key . "=" . $value;
                $i = 1;
            }
        }

        // Tính toán SecureHash
        $secureHash = hash_hmac('sha512', $hashData, $vnp_HashSecret);

        return response()->json(['vnp_SecureHash' => $secureHash]);
    }
    /**
     * Remove the specified resource from storage.
     */
    // public function destroy($id)
    // {
    //     $result = Order::destroy($id);
    //     return $this->sendResponse($result, 'Delete successfully');
    // }

    // public function deleteMulty(Request $request) {
    //     $ids = $request->ids;

    //     $result = Order::whereIn('id', $ids)->delete();

    //     return $this->sendResponse($result, 'Delete successfully');
    // }

    private function updateQtyPrdAndUpdateStatus($iduser, $idorder) {
        $order = Order::findOrFail($idorder);
        $items = $order->items;

        if($order->status == "pending" || $order->status == "processing") {
            foreach($items as $item) {
                $product = ProductColor::where('product_id', $item['product_id'])->where('color_id', $item['color_id'])->first();
                $qty = $product['quantity'] + $item['quantity'];
                $product->quantity = $qty;
                $product->save();
            }
        }
        $order->update(['status' => 'failed']);
        $order->user;
        event(new UpdateOrderEvent($iduser, $order));

    } 
}
