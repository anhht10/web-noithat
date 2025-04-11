<?php

namespace App\Models;

use App\Models\Spec;
use App\Models\ProductColor;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;


class Color extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'hex',
    ];

    public function specs()
    {
        return $this->hasMany(Spec::class);
    }

    public function productColors()
    {
        return $this->hasMany(ProductColor::class);
    }
}
