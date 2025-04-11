<?php

namespace App\Http\Controllers\Client;

use Validator;
use App\Models\Message;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use App\Events\Client\Msg\MsgChannelEvent;
use App\Events\Client\Msg\MsgSeenChannelEvent;

class MessageController extends BaseController
{
    public function index(Request $request)
    {
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'receiver_id'   => 'nullable|exists:users,id',
            'content'       => 'required|string',
            'type'          => 'nullable|string|in:text,image',
            'role'          => 'nullable|string|in:client',
            'seen'          => 'nullable|boolean',
        ]);
       

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        $rcv = $validator->validated();

        $rcv['sender_id'] = $id;

        $msg = Message::create($rcv);
        event(new MsgChannelEvent($rcv));

        return $this->sendResponse($msg, 'Store successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show( string $id, Request $request)
    {
        try {
            // role belongs to sender not receiver
            // update receiver to have seen
            Message::where('receiver_id',$id)->where('role', 'admin')->update(['seen' => true]);

            $msg = Message::where(function($query) use ($id) {
                $query->where('sender_id', $id)->whereNull('receiver_id');
            })->orWhere('receiver_id', $id)->orderByDesc('id')->get();

            event(new MsgSeenChannelEvent($id));

            return $this->sendResponse($msg, 'Store successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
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
