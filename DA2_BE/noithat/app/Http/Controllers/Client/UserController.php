<?php

namespace App\Http\Controllers\Client;

use Validator;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Http\Controllers\Controller;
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
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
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
            // return $this->sendResponse($validator -> validated(), 'Update successfully');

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

    public function updatePassword(Request $request) {
        $validator = Validator::make($request->all(), [
            'email'     => [
                            'string',
                            'email'
                        ],
            'password'  => 'string|min:10',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error', ['Error' => $validator->errors()]);
        }

        try {
            $user = User::where('email', $validator->validated()['email'])->first();
            $user->update(
                $validator -> validated(),
            );
            return $this->sendResponse($user, 'Update successfully');
        } catch (ModelNotFoundException $e) {

            return $this->sendError('User not found', $e->getMessage());
        }
    }
}
