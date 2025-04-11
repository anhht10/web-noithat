<?php
namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Feedback;
use Illuminate\Http\Request;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class FeedbackController extends BaseController
{
    public function index(Request $request)
    {
        $feedbacks = Feedback::with('user')->paginate($request->query('limit') ? $request->query('limit') : Feedback::count());

        $meta = [
            'from' => $feedbacks->firstItem(),
            'to' => $feedbacks->lastItem(),
            'current_page' => $feedbacks->currentPage(),
            'last_page' => $feedbacks->lastPage(),
            'per_page' => $feedbacks->perPage(),
            'total' => $feedbacks->total(),
        ];

        $data = $feedbacks->map(function ($feedback) {
            return [
                'id' => $feedback->id,
                'content' => $feedback->content,
                'user' => [
                    'id' => $feedback->user->id,
                    'name' => $feedback->user->name,
                    'email' => $feedback->user->email,
                    'avatar' => $feedback->user->avatar,
                ],
                'created_at' => $feedback->created_at,
                'updated_at' => $feedback->updated_at,
            ];
        });

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    public function show(string $id)
    {
        try {
            $feedback = Feedback::with('user')->findOrFail($id);

            $data = [
                'id' => $feedback->id,
                'content' => $feedback->content,
                'user' => [
                    'id' => $feedback->user->id,
                    'name' => $feedback->user->name,
                    'email' => $feedback->user->email,
                    'avatar' => $feedback->user->avatar,
                ],
                'created_at' => $feedback->created_at,
                'updated_at' => $feedback->updated_at,
            ];

            return $this->sendResponse($data, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }


    public function destroy(string $id)
    {
        try {
            $feedback = Feedback::findOrFail($id);
            $feedback->delete();

            return $this->sendResponse($feedback, 'Delete successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function deleteMulty(Request $request)
    {
        $ids = $request->ids;
        $result = Feedback::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');
    }
}