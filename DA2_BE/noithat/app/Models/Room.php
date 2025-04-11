<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Cviebrock\EloquentSluggable\Sluggable;

class Room extends Model
{
    use Sluggable;

    protected $fillable = [
        'name',
        'description',
        'image',
        'icon',
        'slug',
    ];

    public function sluggable(): array {
        return [
            'slug' => [
                'source' => 'name',
                'onUpdate' => true,
            ]
        ];
    }

    public function products(){
        return $this->belongsToMany(Product::class, 'product_rooms');
    }
}
