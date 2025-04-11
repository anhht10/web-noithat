<?php

namespace App\Http\Controllers\Client;

use App\Models\Product;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;

class SearchController extends BaseController
{
    public function index(Request $request) {
        $prd = Product::query()->with(['productColors' => function($query) {
            $query->select('id', 'quantity', 'images', 'product_id');
        }]);

        if($request->has('name') && $request->name !== null) {
            $prd->where('name', 'LIKE', '%' . $request->name . '%')
            ->orWhere('slug', 'LIKE', '%' . $request->name . '%');
        }

        $products= $prd->paginate($request->query('limit') ? $request->query('limit') : 5);


        $data = [
            "products" => $products->items()
        ];

        return $this->sendResponse( $data, 'Get all successfully');

    }
}