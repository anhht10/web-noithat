<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class BaseController extends Controller
{
    public function sendResponse($result, $message, $meta = []) {
        $response = [
            'success'   => true,
            'message'   => $message,
            'meta'      => $meta,
            'data'      => $result,
        ];

        return response()->json( $response, 200); 
    }
   
    public function sendError($error, $message = [], $code = 404) {
        $response = [
            'success' => false,
            'message' => $error,
        ];

        if(!empty($message)) {
            $response['data'] = $message;
        };

        return response()->json( $response, $code); 
    }
}
