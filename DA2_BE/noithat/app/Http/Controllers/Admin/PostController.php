<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Post;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\BaseController;
use App\Events\Admin\Post\AddChannelEvent;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class PostController extends BaseController
{
    public function index(Request $request)
    {
        $query = Post::query();

        if($request->has('sort_field') && $request->sort_field !== null) {
            $sort = 'asc';
            if($request->has('sort') && $request->sort !== null) {
                $sort = $request->sort;
            }

            $query->orderBy($request->sort_field, $sort);
        }

        $posts = $query->withCount('comments')->with('user')->paginate($request->query('limit') ? $request->query('limit') : Post::count());

        $meta = [
            'from' => $posts->firstItem(),
            'to' => $posts->lastItem(),
            'current_page' => $posts->currentPage(),
            'last_page' => $posts->lastPage(),
            'per_page' => $posts->perPage(),
            'total' => $posts->total(),
        ];
        $data = $posts->items();

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'thumbnail' => 'nullable|string',
            'user_id' => 'required|integer|exists:users,id',
            'status' => 'required|string|in:pending,approved,refused',
            'category' => 'nullable|string|max:255',
            'views' => 'nullable|integer',
        ]);
        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $data = $validator->validated();
        $data['role'] = 'admin'; 

        $post = Post::create($data);

        $post->user;
        event(new AddChannelEvent($post));

        return $this->sendResponse($post, message: 'Store successfully');
    }


    public function show(string $slug)
    {
        try {
            $post = Post::withCount('comments')->with('user')->where('slug', '=', $slug)->firstOrFail();

            $response = [
                'id' => $post->id,
                'title' => $post->title,
                'content' => $post->content,
                'thumbnail' => $post->thumbnail,
                'user' => [
                    'id' => $post->user->id,
                    'name' => $post->user->name,
                    'email' => $post->user->email,
                    'avatar' => $post->user->avatar,
                    'slug' => $post->user->slug,
                ],
                'slug' => $post->slug,
                'status' => $post->status,
                'category' => $post->category,
                'views' => $post->views,
                'comments' => $post->comments_count,
                'created_at' => $post->created_at,
                'updated_at' => $post->updated_at,
            ];

            return $this->sendResponse($response, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'content' => 'sometimes|required|string',
            'thumbnail' => 'nullable|string',
            'user_id' => 'sometimes|required|integer|exists:users,id',
            'status' => 'sometimes|required|string|in:approved,pending,refused',
            'category' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        try {
            $post = Post::findOrFail($id);
            $data = $validator->validated();

            $post->update($data);

            return $this->sendResponse($post, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function updateStatus(Request $request, $id)
{
    $validator = Validator::make($request->all(), [
        'status' => 'required|string|in:approved,pending,refused',
    ]);

    if ($validator->fails()) {
        return $this->sendError('Validation Error.', $validator->errors());
    }

    try {
        $post = Post::findOrFail($id);
        $post->status = $request->input('status');
        $post->save();

        return $this->sendResponse($post, 'Update successfully');
    } catch (ModelNotFoundException $e) {
        return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
    }
}

    public function destroy(string $id)
    {
        $result = Post::destroy($id);
        return $this->sendResponse($result, message: 'Delete successfully');
    }

    public function deleteMulty(Request $request)
    {
        $ids = $request->ids;
        $result = Post::whereIn('id', $ids)->delete();
        return $this->sendResponse($result, 'Delete successfully');
    }
}
