<?php

use Illuminate\Http\Request;
use App\Http\Middleware\CheckUser;
use App\Http\Middleware\CheckAdmin;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\RoomController;
use App\Http\Controllers\Admin\SpecController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\ColorController;
use App\Http\Controllers\Admin\OrderController;
use Illuminate\Session\Middleware\StartSession;
use App\Http\Controllers\Admin\CreditController;
use App\Http\Controllers\Admin\ReviewController;
use App\Http\Controllers\Admin\CommentController;
use App\Http\Controllers\Admin\MessageController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\VoucherController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\FeedbackController;
use App\Http\Controllers\Admin\NotificationController;
use App\Http\Controllers\Admin\StatisticsController;

// 

use App\Http\Controllers\Client\PostController as ClientPostController;
use App\Http\Controllers\Client\RoomController as ClientRoomController;
use App\Http\Controllers\Client\UserController as ClientUserController;
use App\Http\Controllers\Client\OrderController as ClientOrderController;
use App\Http\Controllers\Client\ReviewController as ClientReviewController;
use App\Http\Controllers\Client\SearchController as ClientSearchController;
use App\Http\Controllers\Client\CommentController as clientCommnetController;
use App\Http\Controllers\Client\MessageController as ClientMessageController;
use App\Http\Controllers\Client\ProductController as ClientProductController;
use App\Http\Controllers\Client\CategoryController as ClientCategoryController;
use App\Http\Controllers\Client\NotificationController as ClientNotificationController;



Route::group([
    'middleware' => ['api', StartSession::class],
    'prefix' => 'auth',
], function($router) {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/login/google/c1', [AuthController::class, 'loginGoogleC1']);
    Route::post('/login/google/c2', [AuthController::class, 'loginGoogleC2']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:api');
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/profile', [AuthController::class, 'profile'])->middleware('auth:api');
    Route::post('/sendotp', [AuthController::class, 'sendOtp']);
    Route::post('/verifyotp', [AuthController::class, 'verifyOtp']);
});

// ---------------------------------------------- Admin Route ----------------------------------------------
// --------------------------------------- Login with isAdmin true -----------------------------------------
// Users route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/user', [UserController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/user/create', [UserController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/user/{id}', [UserController::class, 'user'])->middleware(['auth:api', CheckAdmin::class, CheckUser::class]);
    Route::put('/admin/user/update/{id}', [UserController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/user/destroy/{id}', [UserController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/user/destroy-multy', [UserController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Categories route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/category', [CategoryController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/category/store', [CategoryController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/category/show/{slug}', [CategoryController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/category/update/{id}', [CategoryController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/category/destroy/{id}', [CategoryController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/category/destroy-multy', [CategoryController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});


// Products route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/product', [ProductController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/product/store', [ProductController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/product/show/{slug}', [ProductController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/product/update/{id}', [ProductController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::patch('/admin/product/update_category', [ProductController::class, 'update_category'])->middleware(['auth:api', CheckAdmin::class]);
    Route::patch('/admin/product/update-quantity', [ProductController::class, 'updateQuantity'])->middleware(['auth:api', CheckAdmin::class]);
    Route::patch('/admin/product/update-mulity-quantity', [ProductController::class, 'updateMultyQuantity'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/product/destroy/{id}', [ProductController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/product/destroy-multy', [ProductController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Colors route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/color', [ColorController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/color/store', [ColorController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/color/show/{id}', [ColorController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/color/update/{id}', [ColorController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/color/destroy/{id}', [ColorController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/color/destroy-multy', [ColorController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);

});

Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/spec', [SpecController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/spec/store', [SpecController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/spec/show/{id}', [SpecController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/spec/update/{id}', [SpecController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/spec/destroy/{id}', [SpecController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/spec/destroy-multy', [SpecController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Reviews route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/review', [ReviewController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/review/product/{productId}', [ReviewController::class, 'reviewsByProduct'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/review/store', [ReviewController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/review/show/{id}', [ReviewController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/review/destroy/{id}', [ReviewController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/review/destroy-multy', [ReviewController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Vouchers route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/voucher', [VoucherController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/voucher/store', [VoucherController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/voucher/show/{id}', [VoucherController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/voucher/update/{id}', [VoucherController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/voucher/destroy/{id}', [VoucherController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/voucher/destroy-multy', [VoucherController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Orders route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/order', [OrderController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/order/store', [OrderController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/order/show/{id}', [OrderController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/order/update/{id}', [OrderController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/order/update_status/{id}', [OrderController::class, 'updateStatus'])->middleware(['auth:api', CheckAdmin::class]);;
    Route::delete('/admin/order/destroy/{id}', [OrderController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/order/destroy-multy', [OrderController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/order/statistics', [OrderController::class, 'statistics'])->middleware(['auth:api', CheckAdmin::class]);
});

// Feedbacks route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/feedback', [FeedbackController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/feedback/show/{id}', [FeedbackController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/feedback/destroy/{id}', [FeedbackController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/feedback/destroy-multy', [FeedbackController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Posts route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/post', [PostController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/post/store', [PostController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/post/show/{slug}', [PostController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/post/update/{id}', [PostController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/post/destroy/{id}', [PostController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/post/destroy-multy', [PostController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
    Route::patch('/admin/post/update_status/{id}', [PostController::class, 'updateStatus'])->middleware(['auth:api', CheckAdmin::class]);
});

// Comments route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/comment', [CommentController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/comment/post/{postId}', [CommentController::class, 'commentsByPost'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/comment/show/{id}', [CommentController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/comment/store', [CommentController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/comment/update/{id}', [CommentController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/comment/destroy/{id}', [CommentController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/comment/destroy-multy', [CommentController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Room
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/room', [RoomController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/room/store', [RoomController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/room/show/{slug}', [RoomController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/room/update/{id}', [RoomController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/room/destroy/{id}', [RoomController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/room/destroy-multy', [RoomController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);

    Route::post('/admin/room/{id}/add-products', [RoomController::class, 'addProducts'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/room/{id}/remove-products', [RoomController::class, 'removeProducts'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/room/{slug}/products', [RoomController::class, 'getProducts'])->middleware(['auth:api', CheckAdmin::class]);

});

// Chat
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/chat', [MessageController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/admin/chat/store', [MessageController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/chat/show/{userid}', [MessageController::class, 'show'])->middleware(['auth:api', CheckAdmin::class]);
    Route::put('/admin/chat/update/{id}', [MessageController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/chat/destroy/{id}', [MessageController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/chat/destroy-multy', [MessageController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);

    Route::post('/admin/chat/{id}/add-products', [MessageController::class, 'addProducts'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/admin/chat/{id}/remove-products', [MessageController::class, 'removeProducts'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/chat/{slug}/products', [MessageController::class, 'getProducts'])->middleware(['auth:api', CheckAdmin::class]);

});

// Notification route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/notification', [NotificationController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::post('/notification/store', [NotificationController::class, 'store'])->middleware(['auth:api', CheckAdmin::class]);
});

// Statistics route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/admin/statistics/profit', [StatisticsController::class, 'profitStatistics'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/statistics/post', [StatisticsController::class, 'postStatistics'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/statistics/order', [StatisticsController::class, 'orderStatistics'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/statistics/user', [StatisticsController::class, 'userStatistics'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/statistics/sell', [StatisticsController::class, 'sellStatistics'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/admin/statistics/goods', [StatisticsController::class, 'goodsStatistics'])->middleware(['auth:api', CheckAdmin::class]);

});


// ---------------------------------------------- Client Route ----------------------------------------------
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/user/{id}', [ClientUserController::class, 'user'])->middleware(['auth:api', CheckUser::class]);
    Route::put('/user/update/{id}', [ClientUserController::class, 'update'])->middleware(['auth:api', CheckUser::class]);
    Route::delete('/user/destroy/{id}', [ClientUserController::class, 'destroy'])->middleware(['auth:api', CheckUser::class]);
    Route::patch('/user/recover/repass', [ClientUserController::class, 'updatePassword']);
});

// Categories route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/category', [ClientCategoryController::class, 'index']);
    Route::get('/category/show/{slug}', [ClientCategoryController::class, 'show']);
});

// Products route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/product', [ClientProductController::class, 'index']);
    Route::get('/product/show/{slug}', [ClientProductController::class, 'show']);
});

// Orders route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/order/{id}', [ClientOrderController::class, 'orderByUser'])->middleware(['auth:api', CheckUser::class]);
    Route::post('/order/store/{id}', [ClientOrderController::class, 'store'])->middleware(['auth:api', CheckUser::class]);
    Route::get('/order/show/{id}/{orderId}', [ClientOrderController::class, 'show'])->middleware(['auth:api', CheckUser::class]);
    Route::put('/order/update/{id}/{orderId}', [ClientOrderController::class, 'update'])->middleware(['auth:api', CheckUser::class]);
    Route::put('/order/update_status/{id}/{orderId}', [ClientOrderController::class, 'updateStatus'])->middleware(['auth:api', CheckUser::class]);
    // Route::delete('/order/destroy/{id}', [ClientOrderController::class, 'destroy'])->middleware(['auth:api', CheckUser::class]);
    Route::post('order/payment/create/{id}/{orderId}', [ClientOrderController::class, 'createPayment'])->middleware(['auth:api', CheckUser::class]);
    Route::get('/order/payment/return/user/{id}', [ClientOrderController::class, 'handleReturn'])->middleware(['auth:api', CheckUser::class]);;
    Route::get('/order/payment/calculate-hash', [ClientOrderController::class, 'calculateSecureHash']);
});

// Posts route
Route::group([
    'middleware' => 'api'
], function($router) {
    // Route::get('/post', [PostController::class, 'index']);
    Route::get('/post', [ClientPostController::class, 'approvedPosts']);
    Route::get('/post/mypost/{id}', [ClientPostController::class, 'postsByUser'])->middleware(['auth:api', CheckUser::class]);
    Route::get('/post/show/{slug}', [ClientPostController::class, 'show']);
    Route::put('/post/update/{id}/{postId}', [ClientPostController::class, 'update'])->middleware(['auth:api', CheckUser::class]);;
    Route::post('/post/store/{id}', [ClientPostController::class, 'store'])->middleware(['auth:api', CheckUser::class]);;
    Route::delete('/post/destroy/{id}/{postId}', [ClientPostController::class, 'destroy'])->middleware(['auth:api', CheckUser::class]);;
    Route::delete('/post/destroy-multy{id}', [ClientPostController::class, 'deleteMulty'])->middleware(['auth:api', CheckUser::class]);;
    Route::patch('/post/{id}/increment-views', [ClientPostController::class, 'incrementViews']);
});

// Comments route
Route::group([
    'middleware' => 'api'
], function($router) {
    // Route::get('/comment', [clientCommnetController::class, 'index'])->middleware(['auth:api', CheckAdmin::class]);
    Route::get('/comment/post/{postId}', [clientCommnetController::class, 'commentsByPost']);
    Route::get('/comment/show/{id}', [clientCommnetController::class, 'show'])->middleware('auth:api');
    Route::post('/comment/store', [clientCommnetController::class, 'store'])->middleware('auth:api');
    Route::put('/comment/update/{id}', [clientCommnetController::class, 'update'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/comment/destroy/{id}', [clientCommnetController::class, 'destroy'])->middleware(['auth:api', CheckAdmin::class]);
    Route::delete('/comment/destroy-multy', [clientCommnetController::class, 'deleteMulty'])->middleware(['auth:api', CheckAdmin::class]);
});

// Reviews route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/review/product/{productId}', [ClientReviewController::class, 'reviewsByProduct']);
    Route::post('/review/store/{id}', [ClientReviewController::class, 'store'])->middleware(['auth:api', CheckUser::class]);
    Route::put('/review/update/{id}/{reviewId}', [ClientReviewController::class, 'update'])->middleware(['auth:api', CheckUser::class]);
    Route::delete('/review/destroy/{id}/{reviewId}', [ClientReviewController::class, 'destroy'])->middleware(['auth:api', CheckUser::class]);
    Route::delete('/review/destroy-multy/{id}', [ClientReviewController::class, 'deleteMulty'])->middleware(['auth:api', CheckUser::class]);

    Route::get('/review/user/{id}/order/unrated', [ClientReviewController::class, 'unrated'])->middleware(['auth:api', CheckUser::class]);
});

// Room
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/room', [ClientRoomController::class, 'index']);
    Route::get('/room/show/{slug}', [ClientRoomController::class, 'show']);

    Route::post('/room/{id}/add-products', [ClientRoomController::class, 'addProducts']);
    Route::delete('/room/{id}/remove-products', [ClientRoomController::class, 'removeProducts']);
    Route::get('/room/{slug}/products', [ClientRoomController::class, 'getProducts']);
});

// Msg route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/chat/{id}', [ClientMessageController::class, 'reviewsByProduct']);
    Route::post('/chat/store/{id}', [ClientMessageController::class, 'store']);
    Route::get('/chat/show/{id}', [ClientMessageController::class, 'show']);
    Route::put('/chat/update/{id}/{chatId}', [ClientMessageController::class, 'update'])->middleware(['auth:api', CheckUser::class]);
    Route::delete('/chat/destroy/{id}/{chatId}', [ClientMessageController::class, 'destroy'])->middleware(['auth:api', CheckUser::class]);
    Route::delete('/chat/destroy-multy/{id}', [ClientMessageController::class, 'deleteMulty'])->middleware(['auth:api', CheckUser::class]);

    Route::get('/chat/user/{id}/order/unrated', [ClientMessageController::class, 'unrated'])->middleware(['auth:api', CheckUser::class]);
});

// Search route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/search', [ClientSearchController::class, 'index']);
});

// Notification route
Route::group([
    'middleware' => 'api'
], function($router) {
    Route::get('/notification/user/{id}', [ClientNotificationController::class, 'index'])->middleware(['auth:api', CheckUser::class]);
    Route::post('/notification/user/{id}/store', [ClientNotificationController::class, 'store'])->middleware(['auth:api', CheckUser::class]);
});
