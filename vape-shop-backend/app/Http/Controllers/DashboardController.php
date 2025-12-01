<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use App\Models\StockMovement;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total_products' => Product::count(),
            'low_stock_count' => Product::lowStock()->count(),
            'out_of_stock_count' => Product::outOfStock()->count(),
            'total_value' => Product::sum(DB::raw('stock * price')),
        ];

        // Sales statistics
        $today = now()->toDateString();
        $thisMonth = now()->startOfMonth()->toDateString();

        $stats['sales_today'] = Sale::whereDate('sale_date', $today)->sum('total_price');
        $stats['sales_month'] = Sale::whereDate('sale_date', '>=', $thisMonth)->sum('total_price');

        // Category breakdown
        $categoryBreakdown = Product::select('categories.name', DB::raw('COUNT(*) as count'))
                                    ->join('categories', 'products.category_id', '=', 'categories.id')
                                    ->groupBy('categories.name')
                                    ->get();

        // Recent activities
        $recentActivities = ActivityLog::with('user')
                                       ->latest()
                                       ->limit(10)
                                       ->get();

        // Top selling products
        $topProducts = Sale::select('products.name', DB::raw('SUM(sales.quantity) as total_sold'))
                           ->join('products', 'sales.product_id', '=', 'products.id')
                           ->whereDate('sales.sale_date', '>=', $thisMonth)
                           ->groupBy('products.name')
                           ->orderByDesc('total_sold')
                           ->limit(5)
                           ->get();

        return response()->json([
            'stats' => $stats,
            'category_breakdown' => $categoryBreakdown,
            'recent_activities' => $recentActivities,
            'top_products' => $topProducts,
        ]);
    }
}