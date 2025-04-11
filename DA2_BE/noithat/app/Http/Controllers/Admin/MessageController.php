<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\User;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use App\Events\Admin\Msg\MsgChannelEvent;
use App\Events\Admin\Msg\MsgSeenChannelEvent;

class MessageController extends BaseController
{
    public function index(Request $request)
    {
        $senders = Message::with(['sender:id,name,slug,email,avatar'])->where('role', 'client')
        ->select('sender_id', DB::raw('MIN(seen) as has_seen'), DB::raw('MAX(created_at) as comment_date'), DB::raw('GROUP_CONCAT(content ORDER BY created_at DESC LIMIT 1) as content'))
        ->groupBy('sender_id')
        ->orderBy('has_seen')
        ->orderByDesc('comment_date') 
        ->get()
        ->map(function ($sender) {
            $sender->comment_date = Carbon::parse($sender->comment_date);
            return $sender;
        });

        return $this->sendResponse($senders , 'successfully');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'sender_id'     => 'required|exists:users,id',
            'receiver_id'   => 'required|exists:users,id',
            'content'       => 'required|string',
            'type'          => 'nullable|string|in:text,image',
            'role'          => 'required|string|in:admin,bot',
            'seen'          => 'nullable|boolean',
        ]);
       

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        $rcv = $validator->validated();

        $msg = Message::create($rcv);
        event(new MsgChannelEvent($rcv));

        return $this->sendResponse($msg, 'Store successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show( $userid, Request $request)
    {
        try {

            Message::where('sender_id',$userid)->where('role', 'client')->update(['seen' => true]);

            $msg = Message::with(['sender:id,name,slug,email,avatar'])->where(function($query) use ($userid) {
                $query->where('sender_id', $userid)->whereNull('receiver_id');
            })->orWhere('receiver_id', $userid)->orderByDesc('id')->get();
            $user = User::select('id','slug','email','name','avatar')->findOrFail($userid);

            $user['chat'] = $msg;
            event(new MsgSeenChannelEvent($userid));
            return $this->sendResponse($user, 'Store successfully');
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
            // 'title'         => 'string',
            // 'description'   => 'nullable|string|max:500',
            // 'image'         => 'nullable|string',
            // 'status'        => 'boolean',
            // 'created_by'    => 'exists:users,id',
            // 'updated_by'    => 'exists:users,id',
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
