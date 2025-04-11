<?php

namespace App\Models;

use App\Models\Spec;
use App\Models\OrderItem;
use App\Models\ProductColor;
use App\Models\Specification;
use Illuminate\Database\Eloquent\Model;
use Cviebrock\EloquentSluggable\Sluggable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Product extends Model
{
    use HasFactory;
    use Sluggable;
    

    protected $fillable = [
        'name',
        'description',
        'short_des',
        'price',
        'discount',
        'quantity',
        'images',
        'status',
        'tags',
        'slug',
        'category_id',
        'spec_id'
    ];

    public function category() {
        // if col name anything then 
        // return $this-belongsTo(Anything::class, 'anything');

        // if col name col_id then
        return $this->belongsTo(Category::class);
    }
        
    public function specs() {
        // if col name anything then 
        // return $this-belongsTo(Anything::class, 'anything');

        // if col name col_id then
        return $this->belongsTo(Spec::class, 'spec_id');
    }

    public function sluggable(): array {
        return [
            'slug' => [
                'source' => 'name',
                'onUpdate' => true,
            ]
        ];
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }
    
    public function productColors()
    {
        return $this->hasMany(ProductColor::class);
    }
    
    public function Specifications()
    {
        return $this->hasMany(Specification::class);
    }

    protected $casts = [
        'tags' => 'array',
    ];

    public function rooms(){
        return $this->belongsToMany(Room::class, 'product_rooms');
    }
    
    public function orderitems(){
        return $this->hasMany(OrderItem::class);
    }
}
