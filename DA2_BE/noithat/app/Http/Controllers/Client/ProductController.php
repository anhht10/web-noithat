<?php

namespace App\Http\Controllers\Client;

use App\Models\Color;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ProductController extends BaseController
// return $this->sendResponse( $query->toSql(), 'Get all successfully');

{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::query();

        $query->orderBy('id', 'asc')->with(['productColors' => function($query) {
            $query->with(['colors' => function($query) {
                $query->select('id', 'name', 'hex');
            }]);
            $query->select('id', 'quantity', 'images', 'status', 'product_id', 'color_id');
        }]);

        $conditions = [
            'name'          => 'like',
            'status'        => '=',
            'category_id'   => '=',
            'category_ids'  => 'many',
            'price'         => '=',
            'discount'      => '=',
            'rg_price'      => 'range',
            'rg_discount'   => 'range',
            'diff_id'       => '<>',
            'color_names'    => 'likes'
        ];

        foreach($conditions as $field => $cond) {
            if($request->has($field) && $request->$field !== null) {
                if($cond === 'like' || $cond === 'likes') {
                    if($field === 'color_names') {
                        $nameCLs = $request->$field;
                        $query->whereHas('productColors.colors', function($query) use ($nameCLs) {
                            // $query->where('name', 'LIKE', '%' . "đen" . '%');
                            foreach ($nameCLs as $index => $color) {
                                if($index === 0) {
                                    $query->where('name', 'LIKE', '%' . $color . '%');

                                } else {
                                    $query->orWhere('name', 'LIKE', '%' . $color . '%');

                                }
                            }
                            // $query->where('name', 'LIKE', '%' . $nameCL . '%');
                        });
                        // return $this->sendResponse( $query->get(), 'Get all successfully');
                    } else {
                        $query->where($field, 'LIKE', '%' . $request->$field . '%');
                        $query->orWhere('slug', 'LIKE', '%' . $request->$field . '%');
                    }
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

                } else if ($cond === 'many') {
                    $c = rtrim($field, 's');
                    $query->whereIn($c, $request->$field);
                    // return $this->sendResponse( $request->$field, 'Get all successfully');
                } else if($cond === '<>') {
                    $c = str_replace('diff_', '', $field);
                    $query->where($c, $cond , $request->$field);    

                }
                else {
                    $query->where($field, $cond , $request->$field);    
                }
            }
        }
        // return $this->sendResponse( $query->toSql(), 'Get all successfully');
        // $analogy = [
        //     'similar' => 'like',

        // ]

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
            // $a = [$product['id'],$product['rating'], $product['name']];
            return $product;
        });
        // $data = $products->items();

        return $this->sendResponse( $data, 'Get all successfully', $meta);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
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

            // 

            $ratingsCount = $product->reviews()->select('rating')->groupBy('rating')->get()
                ->mapWithKeys(function ($review) use ($product) {
                    return [$review->rating => $product->reviews()->whereNull('parent_id')->where('rating', $review->rating)->count()];
                });

            $ratingsCount = collect([1, 2, 3, 4, 5])
            ->mapWithKeys(function ($rating) use ($ratingsCount) {
                return [$rating => $ratingsCount->get($rating, 0)];
            });

            $product['ratings_count'] = $ratingsCount;
            // 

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
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function top_product(Request $request) {
        // 
    }
}
