<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Http\Controllers\BaseController;
use Symfony\Component\HttpFoundation\Response;

class CheckUser extends BaseController
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $qid = $request->route('id');
        $tid = auth()->user()->id;
        $tadmin = auth()->user()->isAdmin;

        if($qid == $tid || $tadmin) {
            return $next($request);
        }
        return $this->sendError('Unauthenticated', ['error' => 'Unauthenticated']);
    }
}
