import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { StockBadge } from '../components/common/Badge';
import { Loading } from '../components/common/Loading';
import { Pagination } from '../components/common/Pagination';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/helpers';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { NICOTINE_STRENGTHS } from '../utils/constants';


const getProductImage = (product) => {
  console.log('=== Product Image Debug ===');
  console.log('Full product:', product);
  console.log('Media files:', product.media_files);
  
  if (!product.media_files || product.media_files.length === 0) {
    console.log('No media files found!');
    return null;
  }
  
  const primaryImage = product.media_files.find(img => img.is_primary);
  console.log('Primary image found:', primaryImage);
  
  if (!primaryImage) {
    console.log('No primary image, using first image');
    const firstImage = product.media_files[0];
    const path = `http://localhost:8000/storage/${firstImage.file_path}`;
    console.log('Using first image path:', path);
    return path;
  }
  
  const imagePath = `http://localhost:8000/storage/${primaryImage.file_path}`;
  console.log('Image path:', imagePath);
  return imagePath;
};


export const Products = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0
  });

  const [filters, setFilters] = useState({
    search: '',
    category_id: searchParams.get('category_id') || '',
    nicotine_strength: '',
    status: searchParams.get('status') || ''
  });

  // Helper function to get product image
  const getProductImage = (product) => {
    const primaryImage = product.media_files?.find(img => img.is_primary);
    return primaryImage ? `http://localhost:8000/storage/${primaryImage.file_path}` : null;
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters, pagination.current_page]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        page: pagination.current_page,
        per_page: 15
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const data = await productService.getAll(params);
      setProducts(data.data);
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
        total: data.total
      });
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, current_page: 1 }));
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }

    try {
      await productService.delete(product.id);
      fetchProducts();
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  const actions = (
    <div className="flex items-center gap-4 w-full">
      <div className="relative flex-1">
        <Input
          placeholder="Search products..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />
        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
      </div>

      <Select
        options={categories.map(c => ({ value: c.id, label: c.name }))}
        value={filters.category_id}
        onChange={(e) => handleFilterChange('category_id', e.target.value)}
        className="w-48"
      />

      <Select
        options={NICOTINE_STRENGTHS}
        value={filters.nicotine_strength}
        onChange={(e) => handleFilterChange('nicotine_strength', e.target.value)}
        className="w-48"
      />

      <Select
        options={[
          { value: 'low', label: 'Low Stock' },
          { value: 'out', label: 'Out of Stock' }
        ]}
        value={filters.status}
        onChange={(e) => handleFilterChange('status', e.target.value)}
        className="w-48"
      />

      {isAdmin() && (
        <Button onClick={() => navigate('/products/new')}>
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </Button>
      )}
    </div>
  );

  return (
    <PageLayout 
      title="Products" 
      subtitle={`${pagination.total} products in inventory`}
      actions={actions}
    >
      {loading ? (
        <Loading />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Brand</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flavor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nicotine</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    {isAdmin() && (
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                        No products found
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => {
                      const imageUrl = getProductImage(product);
                      
                      return (
                        <tr 
                          key={product.id}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={product.name}
                                  className="w-12 h-12 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                  <span className="text-gray-400 text-xs">No img</span>
                                </div>
                              )}
                              <span className="font-medium">{product.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">{product.category?.name}</td>
                          <td className="px-6 py-4">{product.brand || '-'}</td>
                          <td className="px-6 py-4">{product.flavor || '-'}</td>
                          <td className="px-6 py-4">{product.nicotine_strength || '-'}</td>
                          <td className="px-6 py-4">
                            <span className="font-semibold">{product.stock}</span>
                            <span className="text-gray-400 text-sm"> / {product.min_stock}</span>
                          </td>
                          <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                          <td className="px-6 py-4">
                            <StockBadge status={product.stock_status} />
                          </td>
                          {isAdmin() && (
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => navigate(`/products/${product.id}/edit`)}
                                  className="p-2 hover:bg-gray-100 rounded-lg"
                                >
                                  <Edit className="w-4 h-4 text-primary" />
                                </button>
                                <button
                                  onClick={() => handleDelete(product)}
                                  className="p-2 hover:bg-gray-100 rounded-lg"
                                >
                                  <Trash2 className="w-4 h-4 text-danger" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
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
    </PageLayout>
  );
};