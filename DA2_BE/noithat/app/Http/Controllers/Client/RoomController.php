<?php

namespace App\Http\Controllers\Client;

use Validator;
use App\Models\Room;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;

class RoomController extends BaseController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $categories = Room::withCount('products')->paginate($request->query('limit') ? $request->query('limit') : Room::count());

        $meta = [
            'from' => $categories->firstItem(),
            'to' => $categories->lastItem(),
            'current_page' => $categories->currentPage(),
            'last_page' => $categories->lastPage(),
            'per_page' => $categories->perPage(),
            'total' => $categories->total(),
        ];

        $data =  $categories->items();

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'          => 'required|string',
            'image'         => 'string',
            'icon'          => 'string',
            'desctiption'   => 'string|max:500',
            'productIds'    => 'nullable|array',
            'productIds.*'  => 'required|numeric|exists:products,id'
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $room = Room::create($validator->validated());

        if(!!$request->productIds) {
            $room->products()->sync($request->productIds, false);
        }

        return $this->sendResponse($room, 'Store successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }


    public function addProducts(Request $request, $id) {
        $validator = Validator::make($request->all(), [
            'productIds'       => 'required|array',
            'productIds.*'     => 'required|numeric|exists:products,id'
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $prdIds =  $validator->validated()['productIds'];
        
        $room = Room::findOrFail($id);

        // if(!$product->rooms()->where('room_id', $rmid)->exists()) {
        $room->products()->sync($prdIds, false);
        
        return $this->sendResponse($prdIds, 'Store successfully');
    }
    
    public function removeProducts(Request $request, $id) {
        $validator = Validator::make($request->all(), [
            'productIds'       => 'required|array',
            'productIds.*'     => 'required|numeric|exists:products,id'
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $prdIds =  $validator->validated()['productIds'];
        
        $room = Room::findOrFail($id);

        // if(!$product->rooms()->where('room_id', $rmid)->exists()) {
        $room->products()->detach($prdIds, false);
        // $room->products();
        
        return $this->sendResponse($room, 'Store successfully');
    }

    public function getProducts(Request $request, $slug) {
        $room = Room::where('slug', $slug)->firstOrFail();
        $query = $room->products()->orderBy('products.id', 'asc')->with(['productColors' => function($query) {
            $query->with(['colors' => function($query) {
                $query->select('id', 'name', 'hex');
            }]);
            $query->select('id', 'quantity', 'images', 'status', 'product_id', 'color_id');
        }]);
        // return $this->sendResponse( $query, 'Get all successfully', []);


        $conditions = [
            'name'          => 'like',
            'status'        => '=',
            'category_id'   => '=',
            'category_ids'  => 'many',
            'price'         => '=',
            'discount'      => '=',
            'rg_price'      => 'range',
            'rg_discount'   => 'range',
            'color_names'    => 'likes'
        ];

        foreach($conditions as $field => $cond) {
            
            if($request->has($field) && $request->$field !== null) {
                if($cond === 'like' || $cond === 'likes') {
                    if($field === 'color_names') {
                        $nameCLs = $request->$field;
                        $query->whereHas('productColors.colors', function($query) use ($nameCLs) {
                            foreach ($nameCLs as $index => $color) {
                                if($index === 0) {
                                    $query->where('name', 'LIKE', '%' . $color . '%');

                                } else {
                                    $query->orWhere('name', 'LIKE', '%' . $color . '%');

                                }
                            }
                        });
                        // return $this->sendResponse( $query->get(), 'Get all successfully');
                    } else {
                        $query->where($field, 'LIKE', '%' . $request->$field . '%');
                        $query->orWhere('slug', 'LIKE', '%' . $request->$field . '%');
                    }
                } else if ($cond === 'range') {
                    $r = str_replace(['max_', 'min_'], '', $field);
                    $c = str_replace('rg_', '', $field);
                    $e = preg_split('/\|+/', $request->$field);
                    if(isset($e[1])) {
                        if(is_numeric($e[0]) && is_numeric($e[1])) {
                            if($e[0] <= $e[1]) {
                                $query->whereBetween($c, [$e[0], $e[1]]);
                                // return $this->sendResponse( '<=', 'Get all successfully');
                            } else {
                                // $query->where($c, '<=', $e[0])->orWhere($c, '>=', $e[1]);
                                $query->where(function($query) use ($c, $e) {
                                    $query->where($c, '>=', $e[0])
                                          ->orWhere($c, '<=', $e[1]);
                                });
                                // return $this->sendResponse( '>=', 'Get all successfully');
                            }
                        } else {
                            if(is_numeric($e[0])) {
                                $query->where($c, '>=', $e[0]);
                                // return $this->sendResponse( '1|max', 'Get all successfully');
                            } else if (is_numeric($e[1])) {
                                $query->where($c, '<=', $e[1]);
                                // return $this->sendResponse( 'min|1', 'Get all successfully');
                            }
                            // else {
                            //     return $this->sendResponse( 'min|max', 'Get all successfully');
                            // }
                        } 
                    } else {
                        if(is_numeric($e[0])) {
                            $query->where($c, '>=', $e[0]);
                            // return $this->sendResponse( '1|max', 'Get all successfully');
                        }
                    }

                } else if ($cond === 'many') {
                    $c = rtrim($field, 's');
                    $query->whereIn($c, $request->$field);
                    // return $this->sendResponse( $request->$field, 'Get all successfully');
                } else {
                    $query->where($field, $cond , $request->$field);    
                }
            }
        }

        $products = $query->paginate($request->query('limit') ? $request->query('limit') : 10);

        $meta = [
            'from' => $products->firstItem(),
            'to' => $products->lastItem(),
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
        ];

        $products->getCollection()->each(function ($product) {
            $totalQuantity = $product->productColors->sum('quantity');
            $product->quantity = $totalQuantity;
        });

        $data = $products->map(function($product) {
            $product['rating'] = round($product->reviews()->avg('rating'),1);
            return $product;
        });

        $room["products"] = $data;
        
        return $this->sendResponse( $room, 'Get all successfully', $meta);
    }
}
