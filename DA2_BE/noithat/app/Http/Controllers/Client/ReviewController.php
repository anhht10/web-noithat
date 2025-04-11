<?php

namespace App\Http\Controllers\Client;

use App\Models\Order;
use App\Models\Review;
use App\Models\Product;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use App\Events\Client\Rev\AddRevEvent;
use App\Http\Controllers\BaseController;
use Illuminate\Support\Facades\Validator;
use App\Events\Client\Review\AddReviewEvent;
use App\Events\Client\Order\UpdateOrderEvent;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ReviewController extends BaseController
{
    
    public function reviewsByProduct(Request $request, $productId)
    {
        $product = Product::findOrFail($productId);
        $reviews = $product->reviews()->whereNull('parent_id')->with('user')->orderBy('id', 'desc')->paginate($request->query('limit') ? $request->query('limit') : Review::count());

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
                    'slug' => $review->user->slug,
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

        return $this->sendResponse($data, 'successfully', $meta);

    }

    public function store(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'product_id'    => 'required|exists:products,id',
            'content'       => 'nullable|string',
            'rating'        => 'nullable|numeric|min:0|max:5',
            'images'        => 'nullable|array',
            'order_item'    => 'required|numeric'
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $data = $validator->validated();
        $data['user_id'] = $id;
       
        $review = Review::create($data);

        $orderitem = OrderItem::find($data['order_item']);
        $orderitem->rated = 1;
        $orderitem->save();

        $user = $review->user;

        $data = [      
            'id' => $review->id,
            'product_id' => $review->product_id,
            'user' => [
                'id' => $review->user->id,
                'slug' => $review->user->slug,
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

        event(new AddRevEvent($data));

        return $this->sendResponse($data, 'Store successfully');
    }

    public function update(Request $request, $reviewId, $id)
    {
        $validator = Validator::make($request->all(), [
            'product_id'    => 'sometimes|required|exists:products,id',
            'content'       => 'sometimes|required|string',
            'rating'        => 'sometimes|required|numeric|min:0|max:5',
            'images'        => 'sometimes|nullable|json',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        try {
            $review = Review::findOrFail($reviewId);
            $data = $validator->validated();

            if (isset($data['images'])) {
                $data['images'] = json_decode($data['images'], true);
            }

            $review->update($data);

            return $this->sendResponse($review, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        } catch (\Exception $e) {
            return $this->sendError('An error occurred while updating the review', ['Error' => $e->getMessage()]);
        }
    }

    public function destroy($id, $reviewId)
    {
        try {
            $review = Review::findOrFail($reviewId);
            $review->delete();

            return $this->sendResponse($review, 'Delete successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function deleteMulty(Request $request, $id)
    {
        $ids = $request->ids;

        $result = Review::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');
    }

    public function unrated($id) {
        $orders = Order::with(['items' => function ($q1) {
            $q1->with(['product' => function ($q2) {
                $q2->with(['productColors' => function ($q3) {
                    $q3->with('colors');
                }]);
            }]);
            $q1->where('rated', false);
        }])->where('user_id', $id)->where('status', 'completed')->select('id')->get();

        $o = $orders->map(function ($order) {
            $a = $order['items']->map(function ($item) {
                $prd = $item['product'];
                // echo json_encode($item['product']);
                $prdcl = collect(collect($prd)['product_colors'])->firstWhere('color_id', $item['color_id']);
                // echo json_encode(collect(collect($prd)['product_colors'])->firstWhere('color_id', $item['color_id']));

                return [
                    'order_item' => $item['id'], 
                    "id" => $prdcl['product_id'],
                    "name" => $item['product']['name'],
                    "image" => $prdcl['images'][0],
                    "color" => $prdcl['colors'],

                ];
            });

            return [
                'id' => $order['id'],
                'product' => $a
            ];
        });
        return $this->sendResponse($o, 'Delete successfully');
            

    }
}
