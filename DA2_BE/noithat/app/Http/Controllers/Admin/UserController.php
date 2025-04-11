<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class UserController extends BaseController
{

    public function user($id, Request $request) {
        try {
            $user = User::findOrFail($id);
            return $this->sendResponse($user, 'Get detail susscessfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        $users = User::where('isAdmin', 0)->paginate($request->query('limit') ? $request->query('limit') : 10);

        $meta = [
            'from' => $users->firstItem(),
            'to' => $users->lastItem(),
            'current_page' => $users->currentPage(),
            'last_page' => $users->lastPage(),
            'per_page' => $users->perPage(),
            'total' => $users->total(),
        ];

        $data = $users->items();

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'      => 'required|string',
            'email'     => 'required|string|email|unique:users,email',
            'password'  => 'required|string|min:10',
            'avatar'    => 'string',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $user = User::create(array_merge(
            $validator -> validated(),
            // ['password' => bcrypt($request->password)]
        ));

        return $this->sendResponse($user, 'User create successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validator = Validator::make($request->all(), [
            'name'      => 'string',
            'email'     => [
                            'string',
                            'email',
                            Rule::unique('users')->ignore($id),
                        ],
            'password'  => 'string|min:10',
            'avatar'    => 'string',
            'isAdmin'   => 'boolean',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error', ['Error' => $validator->errors()]);
        }

        try {
            $user = User::findOrFail($id);
            $user->update(array_merge(
                $validator -> validated(),
                // ['password' => bcrypt($request->password)]
            ));

            return $this->sendResponse($user, 'Update successfully');
        } catch (ModelNotFoundException $e) {

            return $this->sendError('User not found', $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $result = User::destroy($id);

        return $this->sendResponse($result, 'Delete successfully');
    }

    public function deleteMulty(Request $request) {
        $ids = $request->ids;

        $result = User::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');

    }
}
