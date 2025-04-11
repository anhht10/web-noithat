<?php

namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Spec;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Controllers\BaseController;

class SpecController extends BaseController
{
    public function index(Request $request)
    {
        $specs = Spec::paginate($request->query('limit') ? $request->query('limit') : 10);

        $meta = [
            'from' => $specs->firstItem(),
            'to' => $specs->lastItem(),
            'current_page' => $specs->currentPage(),
            'last_page' => $specs->lastPage(),
            'per_page' => $specs->perPage(),
            'total' => $specs->total(),
        ];


        $data = $specs->map(function($spec) {
                $spec->images = json_decode($spec->images, true);
                $spec->colors = json_decode($spec->colors, true);
                $spec->tags = json_decode($spec->tags, true);
            return $spec;
        });
        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    public function store(Request $request)
    {
        // $validator = Validator::make($request->all(), [
        //     'weight'        => 'numeric',
        //     'height'        => 'numeric',
        //     'length'        => 'numeric',
        //     'width'         => 'numeric',
        //     'material'      => 'string',
        //     'substance'     => 'string',
        //     'design'        => 'string',
        //     'feature'       => 'string',
        //     'colors'        => 'array',
        //     'colors.*'      => 'exists:colors,id',

        // ]);

        // if($validator->fails()) {
        //     return $this->sendError('Validation Error.', $validator->errors());
        // }
        
        $spec = Spec::create($request->all());

        return $this->sendResponse($spec, 'Store successfully');
    }

    public function show(string $id)
    {
        try {
            $spec = Spec::findOrFail($id);
            $spec['colors'] = json_decode($spec->colors, true); 
    
    
            return $this->sendResponse($spec,'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function update(Request $request, string $id)
    {
        // $validator = Validator::make($request->all(), [
        //     'weight'        => 'numeric',
        //     'height'        => 'numeric',
        //     'length'        => 'numeric',
        //     'width'         => 'numeric',
        //     'material'      => 'string',
        //     'substance'     => 'string',
        //     'design'        => 'string',
        //     'feature'       => 'string',
        //     'colors'        => 'json',
        // ]);

        // if($validator->fails()) {
        //     return $this->sendError('Validation Error.', $validator->errors());
        // }
        
        try {
            $product = Spec::findOrFail($id);

            $product->update($request->all());

        return $this->sendResponse($product, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }       
    }

    public function destroy(string $id)
    {
        $result = Spec::destroy($id);
        return $this->sendResponse($result, 'Delete successfully');
    }

    public function deleteMulty(Request $request) {
        $ids = $request->ids;

        $result = Spec::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');

    }
}
