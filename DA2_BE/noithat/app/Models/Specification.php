<?php

namespace App\Models;

use App\Models\Product;
use Illuminate\Database\Eloquent\Model;

class Specification extends Model
{
    protected $fillable = [
        'product_id',
        'name',
        'value',
        'unit',
    ];

    public function products() {
        return $this->belongsTo(Product::class, 'product_id');
    }
}
