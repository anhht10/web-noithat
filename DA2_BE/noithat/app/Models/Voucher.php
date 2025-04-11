<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Voucher extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'code',
        'amount',
        'type',
        'start_date',
        'end_date',
        'status',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}