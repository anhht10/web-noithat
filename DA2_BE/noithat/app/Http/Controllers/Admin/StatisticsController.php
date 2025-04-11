<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Validator;
use App\Models\User;
use App\Models\Order;
use App\Models\Product;
use App\Models\OrderItem;
use App\Models\Post;
use App\Models\ProductColor;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\BaseController;
use App\Events\Admin\Order\UpdateChannelEvent;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Carbon\Carbon;
class StatisticsController extends BaseController
{
    public function profitStatistics(Request $request)
    {
        $validator = Validator::make($request->query(), [
            'start' => 'required|date',
            'end' => 'required|date|after_or_equal:start_date',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $startDate = Carbon::parse($request->query('start'))->startOfDay();
        $endDate = Carbon::parse($request->query('end'))->endOfDay();

        // Lấy tất cả các ngày có đơn hàng và tính toán revenue, expenses, và profit cho từng ngày dựa trên ngày cập nhật gần nhất
        $statistics = Order::select(
                DB::raw('DATE(updated_at) as date'),
                DB::raw('SUM(CASE WHEN status = "completed" THEN total_price ELSE 0 END) as revenue'),
                DB::raw('SUM(CASE WHEN status = "returned" THEN total_price ELSE 0 END) as expenses')
            )
            ->whereBetween('updated_at', [$startDate, $endDate])
            ->groupBy(DB::raw('DATE(updated_at)'))
            ->orderBy(DB::raw('DATE(updated_at)'), 'asc')
            ->get()
            ->map(function ($stat) {
                $stat->date = Carbon::parse($stat->date)->endOfDay()->format('Y-m-d\TH:i:s\Z');
                $stat->revenue = (float) $stat->revenue;
                $stat->expenses = (float) $stat->expenses;
                $stat->profit = $stat->revenue - $stat->expenses;
                return $stat;
            });

        // Tính tổng revenue, expenses, và profit
        $totalRevenue = $statistics->sum('revenue');
        $totalExpenses = $statistics->sum('expenses');
        $totalProfit = $statistics->sum('profit');

        $total = [
            'revenue' => $totalRevenue,
            'expenses' => $totalExpenses,
            'profit' => $totalProfit,
        ];

        // Cấu trúc phản hồi
        $response = [
            'total' => $total,
            'details' => $statistics->map(function ($stat) {
                return [
                    'date' => $stat->date,
                    'data' => [
                        'revenue' => $stat->revenue,
                        'expenses' => $stat->expenses,
                        'profit' => $stat->profit,
                    ],
                ];
            }),
        ];
        return $this->sendResponse($response, 'Get all successfully');
    }

    
    public function postStatistics(Request $request)
    {
        $validator = Validator::make($request->query(), [
            'start' => 'required|date',
            'end' => 'required|date|after_or_equal:start',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $startDate = Carbon::parse($request->query('start'))->startOfDay();
        $endDate = Carbon::parse($request->query('end'))->endOfDay();
        $targetPosts = 10; 

        $totalPosts = Post::whereBetween('updated_at', [$startDate, $endDate])->count();

        $days = ceil($startDate->diffInDays($endDate)); 
        $totalTarget = $days * $targetPosts;

        // Tính phần trăm hoàn thành mục tiêu
        $percentage = ($totalPosts / $totalTarget) * 100;

        // Cấu trúc phản hồi
        $response = [
            'posts' => $totalPosts,
            'target' => $totalTarget,
            'percentage' => round($percentage, 2), // Làm tròn phần trăm đến 2 chữ số thập phân
        ];

        return $this->sendResponse($response, 'Get all successfully');
    }

    public function orderStatistics(Request $request)
    {
        $validator = Validator::make($request->query(), [
            'year' => 'required|integer',
            'week_num' => 'required|integer',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $year = $request->query('year');
        $weekNum = $request->query('week_num');

        // Tính ngày bắt đầu và kết thúc của tuần
        $startDate = Carbon::now()->setISODate($year, $weekNum)->startOfWeek();
        $endDate = $startDate->copy()->endOfWeek();

        // Lấy tất cả các ngày có đơn hàng và tính toán số lượng đơn hàng thành công và trả lại cho từng ngày
        $statistics = Order::select(
                DB::raw('DATE(updated_at) as date'),
                DB::raw('COUNT(CASE WHEN status = "completed" THEN 1 ELSE NULL END) as completed_count'),
                DB::raw('COUNT(CASE WHEN status = "failed" THEN 1 ELSE NULL END) as failed_count'),
                DB::raw('COUNT(CASE WHEN status = "canceled" THEN 1 ELSE NULL END) as canceled_count'),
                DB::raw('COUNT(CASE WHEN status = "returned" THEN 1 ELSE NULL END) as returned_count')
            )
            ->whereBetween('updated_at', [$startDate, $endDate])
            ->groupBy(DB::raw('DATE(updated_at)'))
            ->orderBy(DB::raw('DATE(updated_at)'), 'asc')
            ->get()
            ->map(function ($stat) {
                $stat->date = Carbon::parse($stat->date)->endOfDay()->format('Y-m-d\TH:i:s\Z');
                $stat->day_of_week = Carbon::parse($stat->date)->format('l'); // Thêm thứ trong tuần
                $stat->completed_count = (int) $stat->completed_count;
                $stat->failed_count = (int) $stat->failed_count;
                $stat->canceled_count = (int) $stat->canceled_count;
                $stat->returned_count = (int) $stat->returned_count;
                return $stat;
            });

        // Tính tổng số lượng đơn hàng thành công và trả lại
        $totalCompleted = $statistics->sum('completed_count');
        $totalFailed = $statistics->sum('failed_count');
        $totalCanceled = $statistics->sum('canceled_count');
        $totalReturned = $statistics->sum('returned_count');

        // Tạo dữ liệu chi tiết cho từng ngày trong tuần
        $weekData = collect();
        for ($i = 0; $i < 7; $i++) {
            $date = $startDate->copy()->addDays($i)->endOfDay()->format('Y-m-d\TH:i:s\Z');
            $dayData = $statistics->firstWhere('date', $date);

            $weekData->push([
                'date' => $date,
                'day' => Carbon::parse($date)->format('l'),
                'completed' => $dayData ? $dayData->completed_count : 0,
                'failed' => $dayData ? $dayData->failed_count : 0,
                'canceled' => $dayData ? $dayData->canceled_count : 0,
                'returned' => $dayData ? $dayData->returned_count : 0,
            ]);
        }

        $total = [
            'completed' => $totalCompleted,
            'failed' => $totalFailed,
            'canceled' => $totalCanceled,
            'returned' => $totalReturned,
        ];

        // Cấu trúc phản hồi
        $response = [
            'total' => $total,
            'week' => $weekNum,
            'year' => $year,
            'start' => $startDate->format('Y-m-d\TH:i:s\Z'),
            'data' => $weekData,
        ];

        return $this->sendResponse($response, 'Get all successfully');
    }

    public function userStatistics(Request $request)
    {
        $validator = Validator::make($request->query(), [
            'start' => 'required|date',
            'end' => 'required|date|after_or_equal:start',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $startDate = Carbon::parse($request->query('start'))->startOfDay();
        $endDate = Carbon::parse($request->query('end'))->endOfDay();
        $targetUsers = 10; 

        $totalNewUsers = User::whereBetween('created_at', [$startDate, $endDate])->count();

        // Tính tổng chỉ tiêu
        $days = ceil($startDate->diffInDays($endDate)); 
        $totalTarget = $days * $targetUsers;

        $percentage = ($totalNewUsers / $totalTarget) * 100;

        // Cấu trúc phản hồi
        $response = [
            'new_users' => $totalNewUsers,
            'target' => $totalTarget,
            'percentage' => round($percentage, 2), // Làm tròn phần trăm đến 2 chữ số thập phân
        ];

        return $this->sendResponse($response, 'Get all successfully');
    }

    public function sellStatistics(Request $request)
    {
        $validator = Validator::make($request->query(), [
            'start' => 'required|date',
            'end' => 'required|date|after_or_equal:start',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $startDate = Carbon::parse($request->query('start'))->startOfDay();
        $endDate = Carbon::parse($request->query('end'))->endOfDay();
        $targetRevenue = 5000000; 

        $totalRevenue = Order::where('status', 'completed')
            ->whereBetween('updated_at', [$startDate, $endDate])
            ->sum('total_price');

        // Tính tổng chỉ tiêu
        $days = ceil($startDate->diffInDays($endDate)); // Làm tròn số ngày lên để đảm bảo là số nguyên
        $totalTarget = $days * $targetRevenue;

        $percentage = ($totalRevenue / $totalTarget) * 100;

        $response = [
            'revenue' => $totalRevenue,
            'target' => $totalTarget,
            'percentage' => round($percentage, 2), // Làm tròn phần trăm đến 2 chữ số thập phân
        ];

        return $this->sendResponse($response, 'Get all successfully');
    }

    public function goodsStatistics(Request $request)
    {
        $validator = Validator::make($request->query(), [
            'start' => 'required|date',
            'end' => 'required|date|after_or_equal:start',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $startDate = Carbon::parse($request->query('start'))->startOfDay();
        $endDate = Carbon::parse($request->query('end'))->endOfDay();
        $targetProducts = 50; // Mục tiêu số sản phẩm đã bán mỗi ngày

        // Lấy tổng số sản phẩm đã bán trong khoảng thời gian
        $totalSoldProducts = OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', 'completed')
            ->whereBetween('order_items.updated_at', [$startDate, $endDate])
            ->sum('order_items.quantity');

        // Tính tổng chỉ tiêu
        $days = ceil($startDate->diffInDays($endDate));
        $totalTarget = $days * $targetProducts;

        // Tính phần trăm hoàn thành mục tiêu
        $percentage = ($totalSoldProducts / $totalTarget) * 100;

        // Cấu trúc phản hồi
        $response = [
            'goods' => (int)$totalSoldProducts,
            'target' => $totalTarget,
            'percentage' => round($percentage, 2),
        ];

        return $this->sendResponse($response, 'Get all successfully');
    }
}
