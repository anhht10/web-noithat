<?php
namespace App\Http\Controllers\Admin;

use Validator;
use App\Models\Voucher;
use Illuminate\Http\Request;
use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class VoucherController extends BaseController
{
    public function index(Request $request)
    {
        $vouchers = Voucher::paginate($request->query('limit') ? $request->query('limit') : Voucher::count());

        $meta = [
            'from' => $vouchers->firstItem(),
            'to' => $vouchers->lastItem(),
            'current_page' => $vouchers->currentPage(),
            'last_page' => $vouchers->lastPage(),
            'per_page' => $vouchers->perPage(),
            'total' => $vouchers->total(),
        ];
        $data =  $vouchers->items();

        return $this->sendResponse($data, 'Get all successfully', $meta);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'order_id' => 'nullable|exists:orders,id',
            'code' => 'required|string|unique:vouchers',
            'amount' => 'required|numeric',
            'type' => 'required|in:percentage,fixed',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'status' => 'required|in:active,used,expired',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        $voucher = Voucher::create($validator->validated());

        return $this->sendResponse($voucher, 'Store successfully');
    }

    public function show(string $id)
    {
        try {
            $voucher = Voucher::findOrFail($id);
            return $this->sendResponse($voucher, 'Get successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function update(Request $request, string $id)
    {
        $validator = Validator::make($request->all(), [
            'order_id' => 'nullable|exists:orders,id',
            'code' => 'required|string|unique:vouchers,code,' . $id,
            'amount' => 'required|numeric',
            'type' => 'required|in:percentage,fixed',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'status' => 'required|in:active,used,expired',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }

        try {
            $voucher = Voucher::findOrFail($id);
            $voucher->update($validator->validated());

            return $this->sendResponse($voucher, 'Update successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function destroy(string $id)
    {
        try {
            $voucher = Voucher::findOrFail($id);
            $voucher->delete();

            return $this->sendResponse($voucher, message: 'Delete successfully');
        } catch (ModelNotFoundException $e) {
            return $this->sendError('No data to get', ['Error' => $e->getMessage()]);
        }
    }

    public function deleteMulty(Request $request)
    {
        $ids = $request->ids;
        $result = Voucher::whereIn('id', $ids)->delete();

        return $this->sendResponse($result, 'Delete successfully');
    }

    
}