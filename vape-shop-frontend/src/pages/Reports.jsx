// src/pages/Reports.jsx
import { useState, useEffect } from 'react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Loading } from '../components/common/Loading';
import { Badge, StockBadge } from '../components/common/Badge';
import { formatCurrency, formatDate } from '../utils/helpers';
import { reportService } from '../services/reportService';
import { categoryService } from '../services/categoryService';
import { FileText, TrendingUp, TrendingDown, Package, DollarSign } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

export const Reports = () => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [loading, setLoading] = useState(false);
  const [inventoryData, setInventoryData] = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [movementsData, setMovementsData] = useState(null);
  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState({
    category_id: '',
    date_from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    date_to: new Date().toISOString().split('T')[0]
  });

  // FIXED: Changed useState to useEffect
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const generateInventoryReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category_id) params.category_id = filters.category_id;
      
      const data = await reportService.getInventory(params);
      setInventoryData(data);
    } catch (error) {
      console.error('Failed to generate inventory report:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSalesReport = async () => {
    setLoading(true);
    try {
      const data = await reportService.getSales({
        date_from: filters.date_from,
        date_to: filters.date_to
      });
      setSalesData(data);
    } catch (error) {
      console.error('Failed to generate sales report:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMovementsReport = async () => {
    setLoading(true);
    try {
      const data = await reportService.getMovements({
        date_from: filters.date_from,
        date_to: filters.date_to
      });
      setMovementsData(data);
    } catch (error) {
      console.error('Failed to generate movements report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = () => {
    if (activeTab === 'inventory') generateInventoryReport();
    else if (activeTab === 'sales') generateSalesReport();
    else if (activeTab === 'movements') generateMovementsReport();
  };

  const tabs = [
    { id: 'inventory', label: 'Inventory Report', icon: Package },
    { id: 'sales', label: 'Sales Report', icon: DollarSign },
    { id: 'movements', label: 'Stock Movements', icon: TrendingUp }
  ];

  return (
    <PageLayout 
      title="Reports" 
      subtitle="Generate and view inventory and sales reports"
    >
      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex items-center gap-4">
          {activeTab === 'inventory' && (
            <Select
              label="Category"
              options={categories.map(c => ({ value: c.id, label: c.name }))}
              value={filters.category_id}
              onChange={(e) => setFilters(prev => ({ ...prev, category_id: e.target.value }))}
              className="flex-1"
            />
          )}

          {(activeTab === 'sales' || activeTab === 'movements') && (
            <>
              <Input
                label="From Date"
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters(prev => ({ ...prev, date_from: e.target.value }))}
                className="flex-1"
              />
              <Input
                label="To Date"
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters(prev => ({ ...prev, date_to: e.target.value }))}
                className="flex-1"
              />
            </>
          )}

          <div className="flex items-end">
            <Button onClick={handleGenerateReport} disabled={loading}>
              <FileText className="w-5 h-5 mr-2" />
              {loading ? 'Generating...' : 'Generate Report'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Report Content */}
      {loading ? (
        <Loading text="Generating report..." />
      ) : (
        <>
          {/* Inventory Report */}
          {activeTab === 'inventory' && inventoryData && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Total Products</p>
                  <p className="text-3xl font-bold">{inventoryData.summary.total_products}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Total Stock</p>
                  <p className="text-3xl font-bold">{inventoryData.summary.total_stock}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Inventory Value</p>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(inventoryData.summary.total_value)}
                  </p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Low Stock Items</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {inventoryData.summary.low_stock}
                  </p>
                </Card>
              </div>

              {/* Products Table */}
              <Card title="Inventory Details">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {inventoryData.products.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium">{product.name}</td>
                          <td className="px-6 py-4">{product.category?.name}</td>
                          <td className="px-6 py-4">
                            <span className="font-semibold">{product.stock}</span>
                            <span className="text-gray-400 text-sm"> / {product.min_stock}</span>
                          </td>
                          <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                          <td className="px-6 py-4">{formatCurrency(product.stock * product.price)}</td>
                          <td className="px-6 py-4">
                            <StockBadge status={product.stock_status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}

          {/* Sales Report */}
          {activeTab === 'sales' && salesData && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Total Sales</p>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(salesData.summary.total_sales)}
                  </p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Total Quantity</p>
                  <p className="text-3xl font-bold">{salesData.summary.total_quantity}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Transactions</p>
                  <p className="text-3xl font-bold">{salesData.summary.total_transactions}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Average Sale</p>
                  <p className="text-3xl font-bold">
                    {formatCurrency(salesData.summary.average_sale)}
                  </p>
                </Card>
              </div>

              {/* Sales Chart */}
              {salesData.daily_sales && salesData.daily_sales.length > 0 && (
                <Card title="Daily Sales Trend" className="mb-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesData.daily_sales}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Legend />
                      <Line type="monotone" dataKey="total" stroke="#007AFF" name="Sales" />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              )}

              {/* Top Products */}
              {salesData.top_products && salesData.top_products.length > 0 && (
                <Card title="Top Selling Products" className="mb-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesData.top_products}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="total_sold" fill="#007AFF" name="Units Sold" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              )}

              {/* Sales Table */}
              <Card title="Sales Details">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {salesData.sales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm">{formatDate(sale.sale_date)}</td>
                          <td className="px-6 py-4 font-medium">{sale.product?.name}</td>
                          <td className="px-6 py-4">{sale.quantity}</td>
                          <td className="px-6 py-4">{formatCurrency(sale.unit_price)}</td>
                          <td className="px-6 py-4 font-semibold">{formatCurrency(sale.total_price)}</td>
                          <td className="px-6 py-4 text-sm">{sale.user?.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}

          {/* Movements Report */}
          {activeTab === 'movements' && movementsData && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Stock In</p>
                      <p className="text-3xl font-bold text-green-600">+{movementsData.summary.total_in}</p>
                    </div>
                    <TrendingUp className="w-12 h-12 text-green-500" />
                  </div>
                </Card>
                <Card>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Stock Out</p>
                      <p className="text-3xl font-bold text-red-600">-{movementsData.summary.total_out}</p>
                    </div>
                    <TrendingDown className="w-12 h-12 text-red-500" />
                  </div>
                </Card>
                <Card>
                  <p className="text-sm text-gray-500 mb-1">Total Movements</p>
                  <p className="text-3xl font-bold">{movementsData.summary.total_movements}</p>
                </Card>
              </div>

              {/* Movements Table */}
              <Card title="Movement Details">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {movementsData.movements.map((movement) => (
                        <tr key={movement.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm">{formatDate(movement.created_at)}</td>
                          <td className="px-6 py-4 font-medium">{movement.product?.name}</td>
                          <td className="px-6 py-4">
                            <Badge variant={movement.type === 'in' ? 'success' : 'danger'}>
                              {movement.type === 'in' ? 'Stock In' : 'Stock Out'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 font-semibold">
                            {movement.type === 'in' ? '+' : '-'}{movement.quantity}
                          </td>
                          <td className="px-6 py-4 text-sm">{movement.reason || '-'}</td>
                          <td className="px-6 py-4 text-sm">{movement.user?.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </>
      )}
    </PageLayout>
  );
};