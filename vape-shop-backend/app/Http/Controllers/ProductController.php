<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'mediaFiles']); // Changed to mediaFiles

    // Filters
    if ($request->has('category_id')) {
        $query->where('category_id', $request->category_id);
    }

    if ($request->has('nicotine_strength')) {
        $query->where('nicotine_strength', $request->nicotine_strength);
    }

    if ($request->has('search')) {
        $search = $request->search;
        $query->where(function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
              ->orWhere('brand', 'like', "%{$search}%")
              ->orWhere('flavor', 'like', "%{$search}%")
              ->orWhere('sku', 'like', "%{$search}%");
        });
    }

    if ($request->has('status')) {
        if ($request->status === 'low') {
            $query->lowStock();
        } elseif ($request->status === 'out') {
            $query->outOfStock();
        }
    }

    $products = $query->orderBy('created_at', 'desc')
                      ->paginate($request->per_page ?? 15);

    return response()->json($products);
}
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'brand' => 'nullable|string|max:255',
            'flavor' => 'nullable|string|max:255',
            'nicotine_strength' => 'nullable|string|max:50',
            'sku' => 'nullable|string|unique:products,sku',
            'barcode' => 'nullable|string',
            'stock' => 'required|integer|min:0',
            'min_stock' => 'required|integer|min:0',
            'price' => 'required|numeric|min:0',
            'cost_price' => 'nullable|numeric|min:0',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $validated['slug'] = Str::slug($validated['name']);

        // Auto-generate SKU if not provided
        if (empty($validated['sku'])) {
            do {
                $validated['sku'] = 'PRD-' . strtoupper(Str::random(8));
            } while (Product::where('sku', $validated['sku'])->exists());
        }

        $product = Product::create($validated);

        ActivityLog::log('product_created', "Created product: {$product->name}", $product);

        return response()->json($product->load(['category', 'mediaFiles']), 201);
    }

    // ADD THIS METHOD
    public function show(Product $product)
    {
        $product->load(['category', 'mediaFiles', 'stockMovements.user']);
        
        return response()->json($product);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'name' => 'sometimes|string|max:255',
            'brand' => 'nullable|string|max:255',
            'flavor' => 'nullable|string|max:255',
            'nicotine_strength' => 'nullable|string|max:50',
            'sku' => 'nullable|string|unique:products,sku,' . $product->id,
            'barcode' => 'nullable|string',
            'stock' => 'sometimes|integer|min:0',
            'min_stock' => 'sometimes|integer|min:0',
            'price' => 'sometimes|numeric|min:0',
            'cost_price' => 'nullable|numeric|min:0',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $product->update($validated);

        ActivityLog::log('product_updated', "Updated product: {$product->name}", $product);

        return response()->json($product->load(['category', 'mediaFiles']));
    }

    public function destroy(Product $product)
    {
        $productName = $product->name;
        $product->delete();

        ActivityLog::log('product_deleted', "Deleted product: {$productName}");

        return response()->json(['message' => 'Product deleted successfully']);
    }

    public function alerts()
    {
        $lowStock = Product::with(['category', 'mediaFiles' => function($query) {
                $query->where('is_primary', true);
            }])
            ->lowStock()
            ->get();

        $outOfStock = Product::with(['category', 'mediaFiles' => function($query) {
                $query->where('is_primary', true);
            }])
            ->outOfStock()
            ->get();

        return response()->json([
            'low_stock' => $lowStock,
            'out_of_stock' => $outOfStock,
            'counts' => [
                'low' => $lowStock->count(),
                'out' => $outOfStock->count(),
            ],
        ]);
    }
}