import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/common/Card';
import { Loading } from '../components/common/Loading';
import { dashboardService } from '../services/dashboardService';
import { formatCurrency, formatDateTime } from '../utils/helpers';
import { 
  Package, 
  TrendingDown, 
  AlertCircle, 
  DollarSign,
  ArrowUp,
  TrendingUp,
  ShoppingBag,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await dashboardService.getStats();
      setData(response);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const stats = data?.stats || {};
  const categoryData = data?.category_breakdown?.map(cat => ({
    name: cat.name,
    value: cat.count
  })) || [];

  return (
    <PageLayout 
      title="Dashboard" 
      subtitle="Overview of your vape shop inventory"
    >
      {/* Stats Cards with Gradient Backgrounds */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Products"
          value={stats.total_products || 0}
          icon={Package}
          gradient="from-blue-500 to-blue-600"
          onClick={() => navigate('/products')}
        />
        <StatCard
          title="Low Stock Items"
          value={stats.low_stock_count || 0}
          icon={TrendingDown}
          gradient="from-amber-500 to-orange-600"
          onClick={() => navigate('/products?status=low')}
          alert={stats.low_stock_count > 0}
        />
        <StatCard
          title="Out of Stock"
          value={stats.out_of_stock_count || 0}
          icon={AlertCircle}
          gradient="from-red-500 to-rose-600"
          onClick={() => navigate('/products?status=out')}
          alert={stats.out_of_stock_count > 0}
        />
        <StatCard
          title="Inventory Value"
          value={formatCurrency(stats.total_value || 0)}
          icon={DollarSign}
          gradient="from-emerald-500 to-green-600"
        />
      </div>

      {/* Sales Stats with Enhanced Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6 text-white shadow-xl">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-32 w-32 rounded-full bg-white opacity-10"></div>
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 h-40 w-40 rounded-full bg-white opacity-10"></div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <ShoppingBag className="w-5 h-5" />
              <p className="text-sm font-medium opacity-90">Sales Today</p>
            </div>
            <p className="text-4xl font-bold mb-2">{formatCurrency(stats.sales_today || 0)}</p>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <p className="text-sm opacity-90">Today's revenue</p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 p-6 text-white shadow-xl">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-32 w-32 rounded-full bg-white opacity-10"></div>
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 h-40 w-40 rounded-full bg-white opacity-10"></div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-5 h-5" />
              <p className="text-sm font-medium opacity-90">Sales This Month</p>
            </div>
            <p className="text-4xl font-bold mb-2">{formatCurrency(stats.sales_month || 0)}</p>
            <div className="flex items-center gap-2">
              <ArrowUp className="w-4 h-4" />
              <p className="text-sm opacity-90">Monthly revenue</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown with Enhanced Card */}
        <Card title="Products by Category" className="shadow-lg border-0">
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={90}
                  innerRadius={50}
                  fill="#8884d8"
                  dataKey="value"
                  paddingAngle={2}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend 
                  wrapperStyle={{
                    paddingTop: '20px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center py-16">
              <p className="text-gray-400">No data available</p>
            </div>
          )}
        </Card>

        {/* Recent Activities with Timeline Design */}
        <Card title="Recent Activities" className="shadow-lg border-0">
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {data?.recent_activities?.length > 0 ? (
              data.recent_activities.map((activity, index) => (
                <div key={activity.id} className="relative flex items-start gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full ring-4 ring-indigo-100 group-hover:ring-indigo-200 transition-all" />
                    {index !== data.recent_activities.length - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 mt-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 group-hover:shadow-md transition-all">
                      <p className="text-sm font-medium text-gray-900 mb-1">{activity.description}</p>
                      <p className="text-xs text-gray-500">
                        <span className="font-medium text-indigo-600">{activity.user?.name}</span> • {formatDateTime(activity.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center py-16">
                <p className="text-gray-400">No recent activities</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Top Products with Leaderboard Style */}
      {data?.top_products && data.top_products.length > 0 && (
        <Card title="Top Selling Products (This Month)" className="mt-6 shadow-lg border-0">
          <div className="space-y-3">
            {data.top_products.map((product, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 hover:from-indigo-50 hover:to-purple-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-lg ${
                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                    index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                    index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' :
                    'bg-gradient-to-br from-indigo-500 to-purple-600'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{product.name}</p>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium text-indigo-600">{product.total_sold}</span> units sold
                    </p>
                  </div>
                </div>
                <TrendingUp className="w-5 h-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </Card>
      )}
    </PageLayout>
  );
};

const StatCard = ({ title, value, icon: Icon, gradient, onClick, alert }) => {
  return (
    <div 
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 text-white shadow-xl transition-all ${
        onClick ? 'cursor-pointer hover:shadow-2xl hover:scale-105' : ''
      } ${alert ? 'animate-pulse' : ''}`}
      onClick={onClick}
    >
      <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white opacity-10"></div>
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <Icon className="w-8 h-8 opacity-90" />
          {alert && (
            <div className="absolute -top-2 -right-2 w-3 h-3 bg-white rounded-full animate-ping"></div>
          )}
        </div>
        <p className="text-sm font-medium opacity-90 mb-2">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
};