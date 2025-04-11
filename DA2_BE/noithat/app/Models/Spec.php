<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Spec extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'weight',
        'height',
        'length',
        'width',
        'material',
        'substance',
        'design',
        'feature',
        'colors',
    ];

    public function products()
    {
        return $this->hasOne(Product::class);
    }
}
