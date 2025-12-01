<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function inventory(Request $request)
    {
        $query = Product::with(['category', 'primaryImage']);

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        $products = $query->get();

        $summary = [
            'total_products' => $products->count(),
            'total_stock' => $products->sum('stock'),
            'total_value' => $products->sum(function ($product) {
                return $product->stock * $product->price;
            }),
            'low_stock' => $products->filter(fn($p) => $p->stock_status === 'low')->count(),
            'out_of_stock' => $products->filter(fn($p) => $p->stock_status === 'critical')->count(),
        ];

        return response()->json([
            'summary' => $summary,
            'products' => $products,
        ]);
    }

    public function sales(Request $request)
    {
        $dateFrom = $request->get('date_from', now()->startOfMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->toDateString());

        $sales = Sale::with(['product.category', 'user'])
                     ->whereBetween('sale_date', [$dateFrom, $dateTo])
                     ->orderBy('sale_date', 'desc')
                     ->get();

        $summary = [
            'total_sales' => $sales->sum('total_price'),
            'total_quantity' => $sales->sum('quantity'),
            'total_transactions' => $sales->count(),
            'average_sale' => $sales->avg('total_price'),
        ];

        $dailySales = Sale::select(
                DB::raw('DATE(sale_date) as date'),
                DB::raw('SUM(total_price) as total'),
                DB::raw('SUM(quantity) as quantity')
            )
            ->whereBetween('sale_date', [$dateFrom, $dateTo])
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $topProducts = Sale::select(
                'products.name',
                DB::raw('SUM(sales.quantity) as total_sold'),
                DB::raw('SUM(sales.total_price) as revenue')
            )
            ->join('products', 'sales.product_id', '=', 'products.id')
            ->whereBetween('sales.sale_date', [$dateFrom, $dateTo])
            ->groupBy('products.name')
            ->orderByDesc('total_sold')
            ->limit(10)
            ->get();

        return response()->json([
            'summary' => $summary,
            'daily_sales' => $dailySales,
            'top_products' => $topProducts,
            'sales' => $sales,
        ]);
    }

    public function movements(Request $request)
    {
        // FIXED: make sure date covers full day range
        $dateFrom = Carbon::parse(
            $request->get('date_from', now()->startOfMonth()->toDateString())
        )->startOfDay();

        $dateTo = Carbon::parse(
            $request->get('date_to', now()->toDateString())
        )->endOfDay();

        $movements = StockMovement::with(['product.category', 'user'])
            ->whereBetween('created_at', [$dateFrom, $dateTo])
            ->orderBy('created_at', 'desc')
            ->get();

        $summary = [
            'total_in' => $movements->where('type', 'in')->sum('quantity'),
            'total_out' => $movements->where('type', 'out')->sum('quantity'),
            'total_movements' => $movements->count(),
        ];

        return response()->json([
            'summary' => $summary,
            'movements' => $movements,
        ]);
    }
}
