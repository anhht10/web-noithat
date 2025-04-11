<?php

namespace App\Http\Controllers;

use Throwable;
use Validator;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Carbon\Carbon;
use Illuminate\Support\Facades\Mail;
use App\Http\Controllers\BaseController;
use Laravel\Socialite\Facades\Socialite;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use Illuminate\Session\Middleware\StartSession;

class AuthController extends BaseController
{
    public function register(Request $request) {
        $validator = Validator::make($request->all(), [
            'name'      => 'required|string',
            'email'     => 'required|string|email|unique:users,email',
            'password'  => 'required|string|confirmed|min:10',
            'avatar'    => 'string',
            'isAdmin'   => 'boolean',
        ]);

        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors(), 400);
        }

        $user = User::create(array_merge(
            $validator -> validated(),
            ['password' => bcrypt($request->password)]
        ));

        return $this->sendResponse($user, 'User register successfully');
    }

    public function login() {
        $credetails = request(['email', 'password']);

        if(!$token = auth()->attempt($credetails)) {
            return $this->sendError('Unauthenticated.', ['error' => 'Unauthenticated'], 200);
        };

        $refreshToken = $this->createRefreshToken();

        $success = $this->respondWithToken($token, $refreshToken);
        
        // return response()->json( $success, 200)->cookie('refresh_token', $refreshToken, null, null, true, true, 'Strict');
        return $this->sendResponse($success, 'User login successfully')
            ->cookie('refresh_token', $refreshToken, null, null, false, true, 'Strict');
    }

    public function profile() {
        $success = auth()->user();

        return $this->sendResponse($success, 'Profile fetch successfully');
    } 

    public function refresh(Request $request) {
        // 
        $refreshToken = $request->cookie('refresh_token');

        $decoded = JWTAuth::getJWTProvider()->decode($refreshToken);

        $user = User::find($decoded['user_id']);

        if(!$user) {
            return $this->sendError('User not Exist', ['error' => 'User not exist']);
        };
        
        $token = auth()->login($user);
        
        $refreshToken = $this->createRefreshToken();

        $success = $this->respondWithToken($token, $refreshToken);

        return $this->sendResponse($success, 'Refresh successfully');
    }

    public function logout() {
        $success = auth()->logout();
        $response = response('');
        return $response->withCookie(Cookie::forget('refresh_token'));
    }

    private function respondWithToken($token, $refreshToken) {
        return [
            'access_token' => $token,
            'refresh_token' => $refreshToken,
            'token_type' => 'bearer',
            'expires_in' => auth()->factory()->getTTL()*60,
        ];
    }

    private function createRefreshToken() {
        $data = [
            'user_id' => auth()->user()->id,
            'random' => rand().time(),
            'exp' => time() + config('jwt.refresh_ttl'),
        ];

        $refreshToken = JWTAuth::getJWTProvider()->encode($data);
        return $refreshToken;
    }

    // sign with google
    public function loginGoogleC1(Request $request) {
        try {
            $validator = Validator::make($request->all(), [
                'access_token' => 'required|string',  // Kiểm tra xem access_token có được truyền vào không
            ]);

            if ($validator->fails()) {
                return $this->sendResponse([], 'Access token không hợp lệ', 400);
            }

            $googleUser = Socialite::driver('google')->userFromToken($request->access_token);

            $gg_email = $googleUser->getEmail();
            $gg_id = $googleUser->getId();

            $existed = User::where('email', $gg_email)->first();

            if($existed) {
                if(!$existed->google_id) {
                    $existed->google_id = $gg_id;
                    $existed->save();
                }

                $user = $existed;
            } else {
                $user = User::create([
                    'name' => $googleUser->getName(),
                    'email' => $googleUser->getEmail(),
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'password' => bcrypt(Str::random(16)),
                ]);
            };

            // if(!$token = auth()->attempt(['email'=> $gg_email])) {
            //     return $this->sendError('Unauthenticated.', ['error' => 'Unauthenticated'], 200);
            // };

            auth()->login($user);
            $token = JWTAuth::fromUser($user);

            $refreshToken = $this->createRefreshToken();
            $success = $this->respondWithToken($token, $refreshToken);
      
            return $this->sendResponse($success, 'User login successfully')
                ->cookie('refresh_token', $refreshToken, null, null, false, true, 'Strict');
        } catch (Throwable $th) {
            return $this->sendResponse('Validation Error.', $th->getMessage(), 500);
        }
    }
    
    public function loginGoogleC2(Request $request) {
        try {
            $validator = Validator::make($request->all(), [
                'access_token' => 'required|string',  // Kiểm tra xem access_token có được truyền vào không
            ]);

            if ($validator->fails()) {
                return $this->sendError('Validation Error.', $validator->errors(), 400);
            }

            $googleUser = Socialite::driver('google')->userFromToken($request->access_token);

            $gg_email = $googleUser->getEmail();
            $gg_id = $googleUser->getId();

            $existed = User::where('email', $gg_email)->first();

            if($existed) {
                if(!$existed->google_id) {
                    $existed->google_id = $gg_id;
                    $existed->save();
                }

                $user = $existed;

                auth()->login($user);
                $token = JWTAuth::fromUser($user);

                $refreshToken = $this->createRefreshToken();
                $success = $this->respondWithToken($token, $refreshToken);
                return $this->sendResponse($success, 'User login successfully')
                    ->cookie('refresh_token', $refreshToken, null, null, false, true, 'Strict');
            } 
            return $this->sendError('Unauthenticated.', ['error' => 'Unauthenticated'], 401);
        } catch (Throwable $th) {
            return $this->sendResponse('Validation Error.', $th->getMessage(), 500);
        }
    }

    public function sendOtp(Request $request) {
        $action = $request->input('action');

        $rules = [
            'email' => ['required', 'string', 'email'],
            'action' => ['required', 'string', 'in:register,reset_password'],
        ];

        if ($action === 'register') {
            $rules['email'][] = 'unique:users,email';
        } elseif ($action === 'reset_password') {
            $rules['email'][] = 'exists:users,email';
        }

        $validator = Validator::make($request->all(), $rules);
        if($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $otp = rand(100000, 999999); 

        session()->put('otps.' . $request->email, [
            'otp' => $otp,
            // 'otp_email' => $request->email,
            'created_at' => now(),
        ]);
        Mail::send('emails.otp', ['otp' => $otp], function($message) use ($request) {
            $message->to($request->email);
            $message->subject('Your OTP Code');
        });

        return $this->sendResponse([], "OTP sent successfully. Please check your email");
    }

    public function verifyOtp(Request $request) {
    
        $validator = Validator::make($request->all(), [
            'email' => 'required|string|email',
            'otp' => 'required|string|digits:6',
        ]);
    
        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }
    
        $email = $request->input('email');
        $otp = $request->input('otp');
    
        // Lấy OTP từ session cho email cụ thể
        $otpRecord = session()->get('otps.' . $email);
    
        if (!$otpRecord) {
            return $this->sendError('Invalid OTP or email.', []);
        }
    
        // Kiểm tra OTP
        if ($otpRecord['otp'] != $otp) {
            return $this->sendError('Invalid OTP.', []);
        }
    
        $otpExpirationTime = 0.2; // phút
    
        // Kiểm tra thời gian tạo OTP
        $otpCreatedAt = Carbon::parse($otpRecord['created_at']);
        // $otpCreatedAt = Carbon::parse(session('otp_created_at'));
        $minutesDifference = Carbon::now()->diffInMinutes($otpCreatedAt, true); 
    
        if ($minutesDifference > $otpExpirationTime) {
            session()->forget('otps.' . $email);
            return $this->sendError('OTP has expired.', ['error' => 'OTP has expired.']);
        }
    
        // Xóa OTP và thông tin khỏi session sau khi xác nhận thành công
        session()->forget('otps.' . $email);
    
        return $this->sendResponse([], 'OTP verified successfully.'. $minutesDifference);
    }


}
