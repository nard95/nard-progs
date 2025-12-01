<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'brand',
        'flavor',
        'nicotine_strength',
        'sku',
        'barcode',
        'stock',
        'min_stock',
        'price',
        'cost_price',
        'description',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'cost_price' => 'decimal:2',
        'stock' => 'integer',
        'min_stock' => 'integer',
        'is_active' => 'boolean',
    ];

   protected $appends = ['stock_status'];

    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($product) {
            if (empty($product->slug)) {
                $product->slug = Str::slug($product->name);
            }
        });
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }

    public function sales()
    {
        return $this->hasMany(Sale::class);
    }

    public function mediaFiles()
    {
        return $this->hasMany(MediaFile::class);
    }

    public function primaryImage()
    {
        return $this->hasOne(MediaFile::class)->where('is_primary', true);
    }

    // Accessors
    public function getStockStatusAttribute(): string
    {
        if ($this->stock === 0) {
            return 'critical';
        }
        if ($this->stock < $this->min_stock) {
            return 'low';
        }
        return 'good';
    }

    public function getPrimaryImageAttribute()
    {
        $image = $this->primaryImage;
        return $image ? $image->file_path : null;
    }

    // Scopes
    public function scopeLowStock($query)
    {
        return $query->where('stock', '>', 0)
                     ->whereColumn('stock', '<', 'min_stock');
    }

    public function scopeOutOfStock($query)
    {
        return $query->where('stock', 0);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}