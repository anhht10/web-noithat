<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Notification;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use App\Events\Admin\Notification\NtfSendChannelEvent;

class NotificationController extends BaseController
{
    public function index(Request $request)
    {
        try {
            // Notification::where('user_type','client')->update(['is_read' => true]);

            $msg = Notification::where('user_type', 'client')->orderBy('is_read')->paginate($request->query('limit') ? $request->query('limit') : Notification::count());

            $meta = [
                'from' => $msg->firstItem(),
                'to' => $msg->lastItem(),
                'current_page' => $msg->currentPage(),
                'last_page' => $msg->lastPage(),
                'per_page' => $msg->perPage(),
                'total' => $msg->total(),
            ];

            $data = $msg->items();
            return $this->sendResponse($data, 'get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title'         => 'string',
            'message'       => 'required|string',
            'target_user_id'=> 'exists:users,id',
            'is_broadcast'  => 'boolean',
            'user_type'     => 'required|string|in:admin',
            'is_read'       => 'boolean',
        ]);
       

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        $msg = Notification::create($validator->validated());
        event(new NtfSendChannelEvent($msg, $msg->target_user_id));

        return $this->sendResponse($msg, 'Store successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show( string $id, Request $request)
    {
        
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
    }

    public function deleteMulty(Request $request) {

    }
}
