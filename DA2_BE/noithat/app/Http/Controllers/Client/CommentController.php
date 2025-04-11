<?php

namespace App\Http\Controllers\Client;

use Validator;
use App\Models\Comment;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class CommentController extends BaseController
{
    /**
     * Display a listing of the comments.
     */
    public function index(Request $request)
    {
        $comments = Comment::whereNull('parent_id')->with('replies')->paginate($request->query('limit') ? $request->query('limit') : Comment::count());

        $meta = [
            'from' => $comments->firstItem(),
            'to' => $comments->lastItem(),
            'current_page' => $comments->currentPage(),
            'last_page' => $comments->lastPage(),
            'per_page' => $comments->perPage(),
            'total' => $comments->total(),
        ];
        $data = $comments->items();

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    /**
     * Display a listing of the comments for a specific post.
     */
    public function commentsByPost(Request $request, $postId)
    {
        $comments = Comment::whereNull('parent_id')->where('post_id', $postId)->orderByDesc('created_at')
        ->paginate($request->query('limit') ? $request->query('limit') : Comment::whereNull('parent_id')->count());

        $meta = [
            'from' => $comments->firstItem(),
            'to' => $comments->lastItem(),
            'current_page' => $comments->currentPage(),
            'last_page' => $comments->lastPage(),
            'per_page' => $comments->perPage(),
            'total' => $comments->total(),
        ];

        $data = $comments->map(function ($comment) {
            return [
                'id' => $comment->id,
                'content' => $comment->content,
                'user' => [
                    'id' => $comment->user->id,
                    'name' => $comment->user->name,
                    'email' => $comment->user->email,
                    'avatar' => $comment->user->avatar,
                    'isAdmin' => $comment->user->isAdmin,
                ],
                "all_replies" => $comment->allReplies,
                'created_at' => $comment->created_at,
                'updated_at' => $comment->updated_at,
            ];
        });

        // $data = $comments->items();

        return $this->sendResponse($data, 'Get successfully', $meta);
    }

    /**
     * Display the specified comment.
     */
    public function show($id)
    {
        try {
            $comment = Comment::findOrFail($id);
            return $this->sendResponse($comment, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Store a newly created comment in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'content'   => 'required|string',
            'post_id'   => 'required|integer|exists:posts,id',
            'user_id'   => 'required|integer|exists:users,id',
            'parent_id' => 'nullable|integer|exists:comments,id',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $comment = Comment::create($validator->validated());

        return $this->sendResponse($comment, 'Store successfully', 201);
    }

    /**
     * Update the specified comment in storage.
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'content' => 'sometimes|required|string',
            'post_id' => 'sometimes|required|integer|exists:posts,id',
            'user_id' => 'sometimes|required|integer|exists:users,id',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        try {
            $comment = Comment::findOrFail($id);
            $comment->update($request->all());

            return $this->sendResponse($comment, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Remove the specified comment from storage.
     */
    public function destroy($id)
    {
        try {
            $comment = Comment::findOrFail($id);
            $comment->delete();

            return $this->sendResponse($comment, 'Delete successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Remove multiple comments from storage.
     */
    public function deleteMulty(Request $request)
    {
        $ids = $request->ids;

        $result = Comment::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');
    }
}