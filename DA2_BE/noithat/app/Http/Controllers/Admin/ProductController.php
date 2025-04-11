<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Color;
use App\Models\Product;
use App\Models\ProductColor;
use Illuminate\Http\Request;
use App\Models\Specification;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ProductController extends BaseController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::query();

        // $query->with('productColors.colors');
        if($request->has('sort_field') && $request->sort_field !== null) {
            $sort = 'asc';
            if($request->has('sort') && $request->sort !== null) {
                $sort = $request->sort;
            }
            $query->orderBy($request->sort_field, $sort)->with(['productColors' => function($query) {
                $query->with(['colors' => function($query) {
                    $query->select('id', 'name', 'hex');
                }]);
                $query->select('id', 'quantity', 'images', 'status', 'product_id', 'color_id');
            }]);

        } else {
            $query->orderBy('id', 'asc')->with(['productColors' => function($query) {
                $query->with(['colors' => function($query) {
                    $query->select('id', 'name', 'hex');
                }]);
                $query->select('id', 'quantity', 'images', 'status', 'product_id', 'color_id');
            }]);
        }

        
       

        $conditions = [
            'name'          => 'like',
            'status'        => '=',
            'category_id'   => '=',
            'price'         => '=',
            'discount'      => '=',
            'rg_price'      => 'range',
            'rg_discount'   => 'range',
        ];

        foreach($conditions as $field => $cond) {
            if($request->has($field) && $request->$field !== null) {
                if($cond === 'like') {
                    $query->where($field, 'LIKE', '%' . $request->$field . '%');
                    $query->orWhere('slug', 'LIKE', '%' . $request->$field . '%');
                } else if ($cond === 'range') {
                    // $r = str_replace(['max_', 'min_'], '', $field);
                    $c = str_replace('rg_', '', $field);
                    $e = preg_split('/\|+/', $request->$field);
                    // $ss['eq'] = $e[0] == $e[1];
                    // $ss['>='] = $e[0] >= $e[1];
                    // $ss['<='] = $e[0] <= $e[1];
                    // $ss['<='] = isset($e[1]);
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
                            //  else {
                            //     return $this->sendResponse( 'min|max', 'Get all successfully');
                            // }
                        } 
                    } else {
                        if(is_numeric($e[0])) {
                            $query->where($c, '>=', $e[0]);
                            // return $this->sendResponse( '1|max', 'Get all successfully');
                        }
                    }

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
            $product['rating'] = round($product->reviews()->whereNull('parent_id')->avg('rating'),1);
            return $product;
        });
        
        return $this->sendResponse( $data, 'Get all successfully', $meta);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'                  => 'required|string',
            'description'           => 'string',
            'short_des'             => 'string|max:500',
            'price'                 => 'required|numeric',
            'discount'              => 'numeric',
            'status'                => 'boolean',
            'tags'                  => 'array',
            'products'              => 'required|array',
            'products.*.color_id'   => 'numeric|exists:colors,id',
            'products.*.status'     => 'boolean',
            'products.*.description'=> 'string',
            'products.*.quantity'   => 'numeric',
            'products.*.images'     => 'array',
            'specs'                 => 'array',
            'specs.*.name'          => 'required|string',
            'specs.*.value'         => 'required|string',
            'specs.*.unit'          => 'string',
            'category_id'           => 'exists:categories,id',
            'created_by'            => 'exists:users,id',
            'updated_by'            => 'exists:users,id',
        ]);
        DB::beginTransaction();

        try {
            if($validator->fails()) {
                return $this->sendError('Validation Error.', $validator->errors());
            }

            $product = Product::create($validator->validated());

            $products = $validator->validated()['products'];
            $specs = $validator->validated()['specs'] ?? [];

            $product_color = [];
            $listspecs = [];

            foreach($products as $prod) {
                $prod["product_id"] = $product->id;

                $prod_color = ProductColor::create($prod);

                if (!$prod_color) {
                    throw new \Exception('Failed to create product color');
                }

                $product_color[] = $prod_color;
            };

            foreach($specs as $spec) {
                $spec["product_id"] = $product->id;

                $sp = Specification::create($spec);

                if (!$sp) {
                    throw new \Exception('Failed to create product color');
                }

                $listspecs[] = $sp;
            };

            DB::commit();

            $product["products"] = $product_color;
            $product["specs"] = $listspecs;
            return $this->sendResponse($product, 'Store successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            return $this->sendError('Error occurred while storing data: ' . $e->getMessage());
        }

    }

    /**
     * Display the specified resource.
     */
    public function show(string $slug)
    {
        try {
            $product = Product::with([
                'specifications' => function($query) {
                    $query->select('id', 'name', 'value', 'unit', 'product_id');
                },'productColors' => function($query) {
                    $query->orderBy('id', 'asc')->with(['colors' => function($query) {
                        $query->select('id', 'name', 'hex');
                    }]);
                    $query->select('id', 'quantity', 'images', 'status', 'product_id', 'color_id');
                }])->where('products.slug', '=', $slug)->firstOrFail();
                $product['rating'] = round($product->reviews()->whereNull('parent_id')->avg('rating'),1);
    
            $quantity = $product->productColors->sum('quantity');
            $product['quantity'] = $quantity;

            return $this->sendResponse($product,'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validator = Validator::make($request->all(), [
            'name'                  => 'string',
            'description'           => 'nullable|string',
            'short_des'             => 'nullable|string|max:500',
            'price'                 => 'numeric',
            'discount'              => 'nullable|numeric',
            'status'                => 'boolean',
            'tags'                  => 'nullable|array',

            'products'              => 'required|array',
            'products.*.id'         => 'numeric',
            'products.*.color_id'   => 'numeric|exists:colors,id',
            'products.*.status'     => 'boolean',
            'products.*.description'=> 'string',
            'products.*.quantity'   => 'numeric',
            'products.*.images'     => 'array',
            'products.*.action'     => 'required|string|in:update,delete,create',

            'specs'                 => 'array',
            'specs.*.id'            => 'numeric',
            'specs.*.name'          => 'string',
            'specs.*.value'         => 'string',
            'specs.*.unit'          => 'string',
            'specs.*.action'        => 'required|string|in:update,delete,create',

            'category_id'           => 'nullable|exists:categories,id',
            'created_by'            => 'exists:users,id',
            'updated_by'            => 'exists:users,id',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }
        
        DB::beginTransaction();
        try {

            $product = Product::findOrFail($id);

            $product->update(array_merge(
                $validator->validated(),
                [
                    "description" => $request->description,
                    "short_des" => $request->short_des,
                    "discount" => $request->discount,
                    "tags" => $request->tags,
                ]
            ));

            $products = $validator->validated()['products'];
            $specs = $validator->validated()['specs'] ?? [];

            $product_color = [];
            $listspecs = [];

            foreach($products as $prod) {
                $prod["product_id"] = $product->id;
                if($prod["action"] === 'update') {
                    $prod_color = ProductColor::findOrFail($prod['id']);
                    $prod_color->update($prod);
                    if (!$prod_color) {
                        throw new \Exception('Failed to update product color');
                    }
                    $product_color[] = $prod_color;
                } else if ($prod["action"] === 'create') {
                    $prod["product_id"] = $product->id;
                    $prod_color = ProductColor::create($prod);
                    if (!$prod_color) {
                        throw new \Exception('Failed to create product color');
                    }
                    $product_color[] = $prod_color;
                } else {
                    ProductColor::destroy($prod['id']);
                }
            };

            foreach($specs as $spec) {
                $spec["product_id"] = $product->id;
                if($spec["action"] === 'update') {
                    $sp = Specification::findOrFail($spec['id']);
                    $sp->update($spec);

                    if (!$sp) {
                        throw new \Exception('Failed to update product color');
                    }
                    $listspecs[] = $sp;
                } else if ($spec["action"] === 'create') {
                    $sp = Specification::create($spec);
                    if (!$sp) {
                        throw new \Exception('Failed to create product color');
                    }
                    $listspecs[] = $sp;
                } else {

                    Specification::destroy($spec['id']);
                }

            };
            // return $this->sendResponse($specs, 'Update successfully');


            DB::commit();
            return $this->sendResponse($product, 'Update successfully');
        } catch (Exception  $e) {
            DB::rollback();
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }       
    }

    public function update_category(Request $request) {
        $ids = $request->ids;

        $validator = Validator::make($request->all(), [
            'category_id'   => 'nullable|exists:categories,id',
        ]);

        $result = Product::whereIn('id', $ids)->update($validator->validated());
        return $this->sendResponse($result, 'Update successfully');

    }

    public function updateQuantity(Request $request, $id) {
    }
   
    public function updateMultyQuantity(Request $request) {
        $updates = $request->input('update');


        DB::beginTransaction();
        $i = 0;
        foreach ($updates as $update) {
            $i++;
            $product = Product::where('id', $update['id'])
                ->lockForUpdate()   
                ->first();

            if ($product) {
                $quantity = $product->quantity;
                if ($quantity < $update['amn']) {
                    return $this->sendError("Not enough stock for product {$product->name}.", ["id" => $product->id] );
                }
                $product->quantity = $quantity - $update['amn'];
                $product->save();
            } else {
                return $this->sendError("Product with ID {$update['id']} not found.",[] );
            }
        }
        DB::commit();
        return $this->sendResponse($i, 'successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $result = Product::destroy($id);
        return $this->sendResponse($result, 'Delete successfully');
    }

    public function deleteMulty(Request $request) {
        $ids = $request->ids;

        $result = Product::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');

    }

    // public function addToRooms(Request $request) {
    //     $validator = Validator::make($request->all(), [
    //         'productId'     => 'required|numeric|exists:products,id',
    //         'roomIds'       => 'required|array',
    //         'roomIds.*'     => 'required|numeric|exists:rooms,id'
    //     ]);

    //     if($validator->fails()) {
    //         return $this->sendError('Validation Error.', $validator->errors());
    //     }

    //     $roomIds =  $validator->validated()['roomIds'];
    //     $prdId =  $validator->validated()['productId'];
        
    //     $product = Product::findOrFail($prdId);

    //         // if(!$product->rooms()->where('room_id', $rmid)->exists()) {
    //     $product->rooms()->sync($roomIds, false);
        
    //     return $this->sendResponse($roomIds, 'Store successfully');
    // }
}
