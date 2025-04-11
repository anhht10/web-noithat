<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Category;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;

class CategoryController extends BaseController
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $categories = Category::withCount('products')->paginate($request->query('limit') ? $request->query('limit') : Category::count());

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
            'title'         => 'required|string',
            'description'   => 'nullable|string|max:500',
            'image'         => 'nullable|string',
            'status'        => 'boolean',
            'created_by'    => 'nullable|exists:users,id',
            'updated_by'    => 'nullable|exists:users,id',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        $category = Category::create($validator->validated());

        return $this->sendResponse($category, 'Store Category successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show( string $slug, Request $request)
    {
        // $category = Category::
        $category = Category::withCount('products')->where('slug', '=', $slug)->first();

        if(!$category) {
            return $this->sendError('No data to get', ['Error' => "slug isn't called '$slug'" ]);
        } else {
            
            $query = $category->products()->orderBy('id', 'asc')->with(['productColors' => function($query) {
                $query->with(['colors' => function($query) {
                    $query->select('id', 'name', 'hex');
                }]);
                $query->select('id', 'quantity', 'images', 'status', 'product_id', 'color_id');
            }]) ->paginate($request->query('limit') ? $request->query('limit') : $category->products_count);
            
            $meta = [
                'from' => $query->firstItem(),
                'to' => $query->lastItem(),
                'current_page' => $query->currentPage(),
                'last_page' => $query->lastPage(),
                'per_page' => $query->perPage(),
                'total' => $query->total(),
            ];

            $query->getCollection()->each(function ($product) {
                $totalQuantity = $product->productColors->sum('quantity');
                $product->quantity = $totalQuantity;
            });
            
            $products = $query->items();
            $category->products = $products;
            $category->meta = $meta;

            return $this->sendResponse($category,'Get category by id successfully');
        }
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validator = Validator::make($request->all(), [
            'title'         => 'string',
            'description'   => 'nullable|string|max:500',
            'image'         => 'nullable|string',
            'status'        => 'boolean',
            'created_by'    => 'exists:users,id',
            'updated_by'    => 'exists:users,id',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        $category = Category::find($id);
        if(!$category) {
            return $this->sendErorr('Error Update', ['Error' => 'No data with id ']);
        }        
        $category->update($validator->validated());

        return $this->sendResponse($category, 'Update category successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $category = Category::destroy($id);
        return $this->sendResponse($category, 'Delete category successfully');
    }

    public function deleteMulty(Request $request) {
        $ids = $request->ids;

        $result = Category::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');

    }
}



