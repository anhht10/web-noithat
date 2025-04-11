<?php

namespace App\Http\Controllers\Client;

use Validator;
use App\Models\Post;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class PostController extends BaseController
{
    // public function index(Request $request)
    // {
    //     $posts = Post::with('user')->paginate($request->query('limit') ? $request->query('limit') : 10);

    //     $meta = [
    //         'from' => $posts->firstItem(),
    //         'to' => $posts->lastItem(),
    //         'current_page' => $posts->currentPage(),
    //         'last_page' => $posts->lastPage(),
    //         'per_page' => $posts->perPage(),
    //         'total' => $posts->total(),
    //     ];
        
    //     return $this->sendResponse($posts, 'Get all successfully', $meta);
    // }
//const a = ['pending', 'approved', 'refused'];

    public function approvedPosts(Request $request)
    {
        $query = Post::where('status', 'approved');

        if($request->has('sort_field') && $request->sort_field !== null) {
            $sort = 'asc';
            if($request->has('sort') && $request->sort !== null) {
                $sort = $request->sort;
            }

            $query->orderBy($request->sort_field, $sort);
        }

        $conditions = [
            'name'          => 'like',
            'status'        => '=',
            'rg_created_at' => 'range_time',
            // 'category_id'   => '=',
            // 'category_ids'  => 'many',
            'rg_price'      => 'range',
            'rg_discount'   => 'range',
            'diff_id'       => '<>'
        ];

        $posts = $query->withCount('comments')->with('user')->paginate($request->query('limit') ? $request->query('limit') : Post::count());

        $meta = [
            'from' => $posts->firstItem(),
            'to' => $posts->lastItem(),
            'current_page' => $posts->currentPage(),
            'last_page' => $posts->lastPage(),
            'per_page' => $posts->perPage(),
            'total' => $posts->total(),
        ];

        $data = $posts->map(function ($post) {
            return [
                'comments' => $post->comments_count,
                'id' => $post->id,
                'title' => $post->title,
                'content' => $post->content,
                'thumbnail' => $post->thumbnail,
                'status' => $post->status,
                'category' => $post->category,
                'views' => $post->views,
                'role' => $post->role,
                'user' => [
                    'id' => $post->user->id,
                    'name' => $post->user->name,
                    'email' => $post->user->email,
                    'avatar' => $post->user->avatar,
                    'slug' => $post->user->slug,
                ],
                'slug' => $post->slug,
                'created_at' => $post->created_at,
                'updated_at' => $post->updated_at,
            ];
        });

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    public function postsByUser(Request $request, $id)
    {    

        $posts = Post::withCount('comments')->with('user')
            ->where('user_id', $id)
            ->paginate($request->query('limit') ? $request->query('limit') : 10);
    
        $meta = [
            'from' => $posts->firstItem(),
            'to' => $posts->lastItem(),
            'current_page' => $posts->currentPage(),
            'last_page' => $posts->lastPage(),
            'per_page' => $posts->perPage(),
            'total' => $posts->total(),
        ];
    
        // $data = $posts->map(function ($post) {
        //     return [
        //         'id' => $post->id,
        //         'title' => $post->title,
        //         'content' => $post->content,
        //         'thumbnail' => $post->thumbnail,
        //         'status' => $post->status,
        //         'category' => $post->category,
        //         'views' => $post->views,
        //         'slug' => $post->slug,
        //         'created_at' => $post->created_at,
        //         'updated_at' => $post->updated_at,
        //     ];
        // });
        $data = $posts->items();
    
        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    public function store(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'thumbnail' => 'nullable|string',
            'category' => 'nullable|string|max:255',
            'views' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }
        $data = $validator->validated();
        $data['user_id'] = $id;
        $data['status'] = 'pending'; 
        $data['role'] = 'user'; 

        $post = Post::create($data);

        return $this->sendResponse($post, 'Store successfully');
    }

    public function show(string $slug)
    {
        try {
            $post = Post::withCount('comments')->where('slug', $slug)->firstOrFail();
            $response = [
                'id' => $post->id,
                'comments' => $post->comments_count,
                'title' => $post->title,
                'content' => $post->content,
                'thumbnail' => $post->thumbnail,
                'slug' => $post->slug,
                'user' => [
                    'id' => $post->user->id,
                    'name' => $post->user->name,
                    'email' => $post->user->email,
                    'avatar' => $post->user->avatar,
                    'slug' => $post->user->slug,
                ],
                'category' => $post->category,
                'views' => $post->views,
                'created_at' => $post->created_at,
                'updated_at' => $post->updated_at,
            ];

            return $this->sendResponse($response, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function update(Request $request, $id, $postId)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'content' => 'sometimes|required|string',
            'thumbnail' => 'nullable|string',
            'category' => 'nullable|string|max:255',
            'views' => 'nullable|integer',
        ]);
    
        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }
    
        try {
            $post = Post::findOrFail($postId); 
            $data = $validator->validated();
    
            if (in_array($post->status, ['approved', 'refused'])) {
                $data['status'] = 'pending';
            }
    
            $post->update($data);
    
            return $this->sendResponse($post, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        } catch (\Exception $e) {
            return $this->sendError('An error occurred while updating the post', ['Error' => $e->getMessage()]);
        }
    }

    public function incrementViews($id)
    {
        try {
            DB::transaction(function () use ($id) {
                $post = Post::where('id', $id)->lockForUpdate()->firstOrFail();
                $post->increment('views');
            });
    
            $post = Post::findOrFail($id);
    
            return $this->sendResponse($post, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }



    public function destroy($id, $postId)
    {
        $result = Post::destroy($postId);
        return $this->sendResponse($result, message: 'Delete successfully');
    }

    public function deleteMulty(Request $request, $id)
    {
        $ids = $request->ids;
        $result = Post::whereIn('id', $ids)->delete();
        return $this->sendResponse($result, 'Delete successfully');
    }
}
