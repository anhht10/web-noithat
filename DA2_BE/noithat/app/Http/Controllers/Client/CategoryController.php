<?php

namespace App\Http\Controllers\Client;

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
        //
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
            
            $data = $category->products()->paginate($request->query('limit') ? $request->query('limit') : $category->products_count);
            
            $meta = [
                'from' => $data->firstItem(),
                'to' => $data->lastItem(),
                'current_page' => $data->currentPage(),
                'last_page' => $data->lastPage(),
                'per_page' => $data->perPage(),
                'total' => $data->total(),
            ];
            $products = $data->map(function($product) {
                $product->images = json_decode($product->images, true);
                $product->colors = json_decode($product->colors, true);
                $product->tags = json_decode($product->tags, true);
                return $product;
            });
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
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
