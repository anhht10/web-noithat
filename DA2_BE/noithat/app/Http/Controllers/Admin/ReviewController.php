<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ReviewController extends BaseController
{
    /**
     * Display a listing of the reviews for a specific product.
     */
    public function index(Request $request)
    {
        $reviews = Review::with('user')->paginate($request->query('limit') ? $request->query('limit') : 15);

        $meta = [
            'from' => $reviews->firstItem(),
            'to' => $reviews->lastItem(),
            'current_page' => $reviews->currentPage(),
            'last_page' => $reviews->lastPage(),
            'per_page' => $reviews->perPage(),
            'total' => $reviews->total(),
        ];

        $data = $reviews->map(function ($review) {
            return [
                'id' => $review->id,
                'product_id' => $review->product_id,
                'user' => [
                    'id' => $review->user->id,
                    'name' => $review->user->name,
                    'email' => $review->user->email,
                    'avatar' => $review->user->avatar,
                ],
                'content' => $review->content,
                'rating' => $review->rating,
                'images' => $review->images,
                'created_at' => $review->created_at,
                'updated_at' => $review->updated_at,
            ];
        });

        return $this->sendResponse($data, 'Get successfully', $meta);
    }

        /**
     * Display a listing of the reviews for a specific product.
     */
    public function reviewsByProduct(Request $request, $productId)
    {
        $product = Product::findOrFail($productId);
        $reviews = $product->reviews()->whereNull('parent_id')->with('user')->orderBy('id', 'desc')->paginate($request->query('limit') ? $request->query('limit') : Review::count());

        // $reviews = $product->reviews()->whereNull('parent_id')->with('user')->paginate($request->query('limit') ? $request->query('limit') : Review::count());

        $meta = [
            'from' => $reviews->firstItem(),
            'to' => $reviews->lastItem(),
            'current_page' => $reviews->currentPage(),
            'last_page' => $reviews->lastPage(),
            'per_page' => $reviews->perPage(),
            'total' => $reviews->total(),
        ];

        $data = $reviews->map(function ($review) {
            return [
                'id' => $review->id,
                'product_id' => $review->product_id,
                'user' => [
                    'id' => $review->user->id,
                    'name' => $review->user->name,
                    'email' => $review->user->email,
                    'avatar' => $review->user->avatar,
                    'isAdmin' => $review->user->isAdmin,
                ],
                'content' => $review->content,
                'rating' => $review->rating,
                'images' => $review->images,
                'created_at' => $review->created_at,
                'updated_at' => $review->updated_at,
                // 
                "all_replies" => $review->allReplies,
            ];
        });

        return $this->sendResponse($data, 'Get successfully', $meta);
    }

    /**
     * Store a newly created review in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'product_id'    => 'required|exists:products,id',
            'user_id'       => 'required|exists:users,id',
            'content'       => 'nullable|string',
            'rating'        => 'nullable|numeric|min:0|max:5',
            'images'        => 'nullable|json', // Expecting a JSON string for images
            'parent_id'     => 'nullable|exists:reviews,id', // Expecting a JSON string for images
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $data = $validator->validated();

        if (isset($data['images'])) {
            $data['images'] = json_decode($data['images'], true);
        }

        $review = Review::create($data);

        return $this->sendResponse($review, 'Store successfully');
    }
    /**
     * Display the specified review.
     */
    public function show($id)
    {
        try {
            $review = Review::findOrFail($id);
            return $this->sendResponse($review, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Remove the specified review.
     */
    public function destroy($id)
    {
        try {
            $review = Review::findOrFail($id);
            $review->delete();

            return $this->sendResponse($review, 'Delete successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    
    public function deleteMulty(Request $request)
    {
        $ids = $request->ids;

        $result = Review::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');
    }

    
}