<?php

namespace App\Models;

use App\Models\Color;
use App\Models\Product;
use Illuminate\Database\Eloquent\Model;

class ProductColor extends Model
{
    protected $fillable = [
        'product_id',
        'color_id',
        'quantity',
        'images',
        'status',
        'description'
    ];
    
    public function colors() {
        return $this->belongsTo(Color::class, 'color_id');
    }

    public function products() {
        return $this->belongsTo(Product::class, 'product_id');
    }
    
    protected $casts = [
        'images' => 'array',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($productColor) {
            if (empty($productColor->images)) {
                $productColor->images = ['default-image'];
            }
        });
    }
}
