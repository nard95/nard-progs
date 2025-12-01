<?php

namespace App\Http\Controllers;

use App\Models\StockMovement;
use App\Models\Product;
use App\Models\Sale;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockMovementController extends Controller
{
    public function index(Request $request)
    {
        $query = StockMovement::with(['product.category', 'user']);

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $movements = $query->orderBy('created_at', 'desc')
                           ->paginate($request->per_page ?? 20);

        return response()->json($movements);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'type' => 'required|in:in,out',
            'quantity' => 'required|integer|min:1',
            'reason' => 'nullable|string|max:255',
            'reference_number' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
            'is_sale' => 'boolean',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $product = Product::lockForUpdate()->findOrFail($validated['product_id']);

            $previousStock = $product->stock;

            // Calculate new stock
            if ($validated['type'] === 'in') {
                $newStock = $previousStock + $validated['quantity'];
            } else {
                if ($previousStock < $validated['quantity']) {
                    return response()->json([
                        'message' => 'Insufficient stock'
                    ], 422);
                }
                $newStock = $previousStock - $validated['quantity'];
            }

            // Create stock movement
            $movement = StockMovement::create([
                ...$validated,
                'user_id' => auth()->id(),
                'previous_stock' => $previousStock,
                'new_stock' => $newStock,
            ]);

            // Update product stock
            $product->update(['stock' => $newStock]);

            // Create sale record if it's a sale
            if ($validated['is_sale'] ?? false) {
                Sale::create([
                    'stock_movement_id' => $movement->id,
                    'product_id' => $product->id,
                    'user_id' => auth()->id(),
                    'quantity' => $validated['quantity'],
                    'unit_price' => $product->price,
                    'total_price' => $product->price * $validated['quantity'],
                    'sale_date' => now()->toDateString(),
                ]);
            }

            ActivityLog::log(
                'stock_movement',
                "Stock {$validated['type']}: {$product->name} (Qty: {$validated['quantity']})",
                $movement
            );

            return response()->json($movement->load(['product', 'user']), 201);
        });
    }
}