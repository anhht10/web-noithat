<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Color;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ColorController extends BaseController
{
    public function index(Request $request)
    {
        $categories = Color::paginate($request->query('limit') ? $request->query('limit') : Color::count());

        $meta = [
            'from' => $categories->firstItem(),
            'to' => $categories->lastItem(),
            'current_page' => $categories->currentPage(),
            'last_page' => $categories->lastPage(),
            'per_page' => $categories->perPage(),
            'total' => $categories->total(),
        ];

        $data =  $categories->items();

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'          => 'string',
            'hex'           => 'required|string',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        $color = Color::create($validator->validated());

        return $this->sendResponse($color, 'Store successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $color = Color::findOrFail($id);
            return $this->sendResponse($color,'Get by id successfully');
        } catch (ModelNotFoundException  $e) {
            return $this->sendError('No data to get', $e->getMessage());
        }
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validator = Validator::make($request->all(), [
            'name'          => 'string',
            'hex'           => 'string',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }
        
        try {
            $color = Color::findOrFail($id);
            $color->update($validator->validated());

            return $this->sendResponse($color, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('Error Update', ['Error' => $e->getMessage()]);
        }
       
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $color = Color::destroy($id);
        return $this->sendResponse($color, 'Delete successfully');
    }

    public function deleteMulty(Request $request) {
        $ids = $request->ids;

        $result = Color::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');

    }
}
