<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Cviebrock\EloquentSluggable\Sluggable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Category extends Model
{
    use HasFactory;

    use Sluggable;
    
    protected $fillable = [
        'title',
        'description',
        'image',
        'status',
        'created_by',
        'updated_by',
        'slug',
    ];

    public function sluggable(): array {
        return [
            'slug'=>  [
                'source' => 'title',
                'onUpdate' => true,
            ]
        ];
    }

    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
