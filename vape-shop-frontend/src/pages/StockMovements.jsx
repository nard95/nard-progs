// src/pages/StockMovements.jsx
import { useEffect, useState } from 'react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Alert } from '../components/common/Alert';
import { Loading } from '../components/common/Loading';
import { Badge } from '../components/common/Badge';
import { Pagination } from '../components/common/Pagination';
import { stockService } from '../services/stockService';
import { productService } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatCurrency } from '../utils/helpers';
import { Plus, TrendingUp, TrendingDown, Filter, X, AlertTriangle, DollarSign } from 'lucide-react';
import { STOCK_MOVEMENT_REASONS } from '../utils/constants';

// Stock Movement Form Modal Component
const StockMovementModal = ({ show, onClose, onSuccess }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    product_id: '',
    type: 'in',
    quantity: '',
    reason: '',
    reference_number: '',
    notes: '',
    is_sale: false,
    sale_price: '' // NEW: Capture sale price
  });

  useEffect(() => {
    if (show) {
      fetchProducts();
    }
  }, [show]);

  const fetchProducts = async () => {
    try {
      const data = await productService.getAll({ per_page: 1000 });
      setProducts(data.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Handle product selection
    if (name === 'product_id') {
      const product = products.find(p => String(p.id) === value);
      setSelectedProduct(product);
      // Auto-fill sale price with product price
      if (product && formData.is_sale) {
        setFormData(prev => ({ ...prev, sale_price: product.price }));
      }
    }

    // Clear reason when type changes
    if (name === 'type') {
      setFormData(prev => ({ 
        ...prev, 
        reason: '',
        is_sale: false,
        sale_price: ''
      }));
    }

    // Auto-fill sale price when marking as sale
    if (name === 'is_sale' && checked && selectedProduct) {
      setFormData(prev => ({ ...prev, sale_price: selectedProduct.price }));
    }

    // Clear sale price when unchecking is_sale
    if (name === 'is_sale' && !checked) {
      setFormData(prev => ({ ...prev, sale_price: '' }));
    }
  };

  const validateForm = () => {
    if (!formData.product_id) {
      setError('Please select a product');
      return false;
    }
    if (!formData.quantity || parseInt(formData.quantity) <= 0) {
      setError('Please enter a valid quantity');
      return false;
    }
    if (!formData.reason) {
      setError('Please select a reason');
      return false;
    }

    // Check if trying to remove more stock than available
    if (formData.type === 'out' && selectedProduct) {
      if (parseInt(formData.quantity) > selectedProduct.stock) {
        setError(`Cannot remove ${formData.quantity} units. Only ${selectedProduct.stock} available in stock.`);
        return false;
      }
    }

    // Validate sale price if it's a sale
    if (formData.is_sale && (!formData.sale_price || parseFloat(formData.sale_price) <= 0)) {
      setError('Please enter a valid sale price');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        quantity: parseInt(formData.quantity),
        sale_price: formData.is_sale ? parseFloat(formData.sale_price) : null
      };

      await stockService.createMovement(payload);
      
      onSuccess();
      onClose();
      
      // Reset form
      setFormData({
        product_id: '',
        type: 'in',
        quantity: '',
        reason: '',
        reference_number: '',
        notes: '',
        is_sale: false,
        sale_price: ''
      });
      setSelectedProduct(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create stock movement');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  const reasons = STOCK_MOVEMENT_REASONS[formData.type] || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">New Stock Movement</h2>
            <p className="text-sm text-gray-600 mt-1">Add or remove stock from inventory</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <Alert type="error" message={error} onClose={() => setError('')} />
          )}

          {/* Stock Warning */}
          {formData.type === 'out' && selectedProduct && parseInt(formData.quantity) > selectedProduct.stock && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-red-900">Insufficient Stock</p>
                <p className="text-sm text-red-700 mt-1">
                  Only {selectedProduct.stock} units available. You're trying to remove {formData.quantity} units.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Movement Type *</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'in', reason: '', is_sale: false, sale_price: '' }))}
                className={`p-4 rounded-xl border-2 transition-all ${
                  formData.type === 'in'
                    ? 'border-indigo-500 bg-indigo-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <TrendingUp className={`w-8 h-8 mx-auto mb-2 ${
                  formData.type === 'in' ? 'text-indigo-600' : 'text-gray-400'
                }`} />
                <p className="font-semibold text-gray-900">Stock In</p>
                <p className="text-xs text-gray-500 mt-1">Add to inventory</p>
              </button>

              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'out', reason: '' }))}
                className={`p-4 rounded-xl border-2 transition-all ${
                  formData.type === 'out'
                    ? 'border-indigo-500 bg-indigo-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <TrendingDown className={`w-8 h-8 mx-auto mb-2 ${
                  formData.type === 'out' ? 'text-indigo-600' : 'text-gray-400'
                }`} />
                <p className="font-semibold text-gray-900">Stock Out</p>
                <p className="text-xs text-gray-500 mt-1">Remove from inventory</p>
              </button>
            </div>
          </div>

          <div>
            <Select
              label="Product *"
              name="product_id"
              value={formData.product_id}
              onChange={handleChange}
              options={products.map(p => ({ 
                value: String(p.id), 
                label: `${p.name} - Current Stock: ${p.stock} - ${formatCurrency(p.price)}` 
              }))}
            />
            {selectedProduct && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Current Stock</p>
                    <p className="font-semibold text-gray-900">{selectedProduct.stock} units</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Price</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(selectedProduct.price)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">After Movement</p>
                    <p className="font-semibold text-gray-900">
                      {formData.quantity ? (
                        formData.type === 'in' 
                          ? selectedProduct.stock + parseInt(formData.quantity)
                          : selectedProduct.stock - parseInt(formData.quantity)
                      ) : '-'} units
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Input
            label="Quantity *"
            name="quantity"
            type="number"
            min="1"
            value={formData.quantity}
            onChange={handleChange}
            placeholder="Enter quantity"
          />

          <Select
            label="Reason *"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            options={reasons.map(r => ({ value: r, label: r }))}
          />

          <Input
            label="Reference Number"
            name="reference_number"
            value={formData.reference_number}
            onChange={handleChange}
            placeholder="e.g., PO-12345 or INV-67890"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              className="input w-full rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="Additional notes..."
            />
          </div>

          {formData.type === 'out' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl">
                <input
                  type="checkbox"
                  name="is_sale"
                  checked={formData.is_sale}
                  onChange={handleChange}
                  className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                  id="is_sale"
                />
                <label htmlFor="is_sale" className="flex-1">
                  <p className="text-sm font-semibold text-green-900">This is a sale</p>
                  <p className="text-xs text-green-700 mt-0.5">Will be recorded in sales report with revenue calculation</p>
                </label>
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>

              {formData.is_sale && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                  <Input
                    label="Sale Price *"
                    name="sale_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.sale_price}
                    onChange={handleChange}
                    placeholder="Enter sale price"
                  />
                  {formData.quantity && formData.sale_price && (
                    <div className="mt-3 pt-3 border-t border-indigo-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-indigo-700">Total Sale Amount:</span>
                        <span className="text-lg font-bold text-indigo-900">
                          {formatCurrency(parseInt(formData.quantity) * parseFloat(formData.sale_price))}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-4 pt-4 border-t">
            <Button onClick={handleSubmit} disabled={loading} className="flex-1">
              {loading ? 'Saving...' : 'Create Movement'}
            </Button>
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StockMovements = () => {
  const { isAdmin } = useAuth();
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [success, setSuccess] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0
  });

  const [filters, setFilters] = useState({
    type: '',
    product_id: '',
    date_from: '',
    date_to: '',
    is_sale: ''
  });

  useEffect(() => {
    fetchMovements();
  }, [filters, pagination.current_page]);

  const fetchMovements = async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        page: pagination.current_page,
        per_page: 20
      };
      
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const data = await stockService.getMovements(params);
      setMovements(data.data);
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
        total: data.total
      });
    } catch (error) {
      console.error('Failed to fetch movements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, current_page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      type: '',
      product_id: '',
      date_from: '',
      date_to: '',
      is_sale: ''
    });
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  const handleSuccess = () => {
    setSuccess('Stock movement created successfully!');
    fetchMovements();
    setTimeout(() => setSuccess(''), 3000);
  };

  const actions = isAdmin() && (
    <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
      <Plus className="w-4 h-4" />
      New Movement
    </Button>
  );

  return (
    <PageLayout 
      title="Stock Movements" 
      subtitle={`${pagination.total} movements recorded`}
      actions={actions}
    >
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Filters */}
      <Card className="mb-6 shadow-lg border-0">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-gray-900">Filters</h3>
              {hasActiveFilters && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full font-medium">
                  {Object.values(filters).filter(Boolean).length}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              {showFilters ? 'Hide' : 'Show'} Filters
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-4 border-t">
              <Select
                options={[
                  { value: 'in', label: 'Stock In' },
                  { value: 'out', label: 'Stock Out' }
                ]}
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                placeholder="All Types"
              />

              <Select
                options={[
                  { value: '1', label: 'Sales Only' },
                  { value: '0', label: 'Non-Sales Only' }
                ]}
                value={filters.is_sale}
                onChange={(e) => handleFilterChange('is_sale', e.target.value)}
                placeholder="All Movements"
              />

              <Input
                type="date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                placeholder="From date"
              />

              <Input
                type="date"
                value={filters.date_to}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                placeholder="To date"
              />

              {hasActiveFilters && (
                <Button 
                  variant="secondary" 
                  onClick={clearFilters}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Clear All
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      {loading ? (
        <Loading />
      ) : (
        <>
          <Card className="shadow-lg border-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Quantity</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Stock Change</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {movements.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <TrendingUp className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-500 text-lg font-medium">No stock movements found</p>
                          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    movements.map((movement) => (
                      <tr key={movement.id} className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all group">
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDateTime(movement.created_at)}
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                              {movement.product?.name}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">{movement.product?.category?.name}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={movement.type === 'in' ? 'success' : 'danger'}>
                            {movement.type === 'in' ? (
                              <>
                                <TrendingUp className="w-3 h-3 inline mr-1" />
                                Stock In
                              </>
                            ) : (
                              <>
                                <TrendingDown className="w-3 h-3 inline mr-1" />
                                Stock Out
                              </>
                            )}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`font-bold text-lg ${
                            movement.type === 'in' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {movement.type === 'in' ? '+' : '-'}{movement.quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 bg-gray-100 rounded text-sm font-medium">
                              {movement.previous_stock}
                            </span>
                            <span className="text-gray-400">→</span>
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-sm font-semibold">
                              {movement.new_stock}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {movement.is_sale && movement.sale_price ? (
                            <div>
                              <p className="font-bold text-green-600">
                                {formatCurrency(movement.sale_price * movement.quantity)}
                              </p>
                              <p className="text-xs text-gray-500">
                                @ {formatCurrency(movement.sale_price)} each
                              </p>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-700">{movement.reason || '-'}</p>
                          {movement.is_sale && (
                            <Badge variant="success" className="mt-1 inline-flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              Sale
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {movement.user?.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {movement.reference_number || '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {pagination.last_page > 1 && (
            <Pagination
              currentPage={pagination.current_page}
              totalPages={pagination.last_page}
              onPageChange={(page) => setPagination(prev => ({ ...prev, current_page: page }))}
            />
          )}
        </>
      )}

      <StockMovementModal 
        show={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
      />
    </PageLayout>
  );
};