import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Alert } from '../components/common/Alert';
import { Loading } from '../components/common/Loading';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { NICOTINE_STRENGTHS } from '../utils/constants';
import { Upload, X } from 'lucide-react';

export const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    category_id: '',
    name: '',
    brand: '',
    flavor: '',
    nicotine_strength: '',
    sku: '',
    barcode: '',
    stock: 0,
    min_stock: 10,
    price: '',
    cost_price: '',
    description: '',
    is_active: true
  });

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchProduct();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProduct = async () => {
    try {
      const product = await productService.getById(id);
      setFormData({
        category_id: product.category_id,
        name: product.name,
        brand: product.brand || '',
        flavor: product.flavor || '',
        nicotine_strength: product.nicotine_strength || '',
        sku: product.sku || '',
        barcode: product.barcode || '',
        stock: product.stock,
        min_stock: product.min_stock,
        price: product.price,
        cost_price: product.cost_price || '',
        description: product.description || '',
        is_active: product.is_active
      });
      
      // Find primary image from mediaFiles
      const primaryImage = product.media_files?.find(img => img.is_primary);
      if (primaryImage) {
        setImagePreview(`http://localhost:8000/storage/${primaryImage.file_path}`);
      }
    } catch (error) {
      setError('Failed to load product');
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // Convert values to proper types
      const submitData = {
        category_id: parseInt(formData.category_id),
        name: formData.name,
        stock: parseInt(formData.stock) || 0,
        min_stock: parseInt(formData.min_stock) || 10,
        price: parseFloat(formData.price) || 0,
        is_active: formData.is_active
      };

      // Add optional fields if they have values
      if (formData.brand) submitData.brand = formData.brand;
      if (formData.flavor) submitData.flavor = formData.flavor;
      if (formData.nicotine_strength) submitData.nicotine_strength = formData.nicotine_strength;
      if (formData.sku) submitData.sku = formData.sku;
      if (formData.barcode) submitData.barcode = formData.barcode;
      if (formData.description) submitData.description = formData.description;
      if (formData.cost_price) submitData.cost_price = parseFloat(formData.cost_price);

      let product;
      if (isEdit) {
        product = await productService.update(id, submitData);
        setSuccess('Product updated successfully!');
      } else {
        product = await productService.create(submitData);
        setSuccess('Product created successfully!');
      }

      // Upload image if provided
      if (imageFile) {
        await productService.uploadImage(product.id, imageFile);
      }

      setTimeout(() => {
        navigate('/products');
      }, 1500);

    } catch (err) {
      console.error('Error saving product:', err);
      
      const errorMessage = err.response?.data?.message || 'Failed to save product';
      const errors = err.response?.data?.errors;
      
      if (errors) {
        const errorList = Object.entries(errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        setError(`${errorMessage}\n\n${errorList}`);
      } else {
        setError(errorMessage);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <PageLayout 
      title={isEdit ? 'Edit Product' : 'Add New Product'}
      subtitle={isEdit ? 'Update product information' : 'Create a new product in inventory'}
    >
      <div className="max-w-4xl">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card title="Product Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Category *"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                options={categories.map(c => ({ value: String(c.id), label: c.name }))}
                required
                className="md:col-span-2"
              />

              <Input
                label="Product Name *"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="md:col-span-2"
                placeholder="e.g., Blue Raspberry Ice"
              />

              <Input
                label="Brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g., Cloud Nine"
              />

              <Input
                label="Flavor"
                name="flavor"
                value={formData.flavor}
                onChange={handleChange}
                placeholder="e.g., Blue Raspberry"
              />

              <Select
                label="Nicotine Strength"
                name="nicotine_strength"
                value={formData.nicotine_strength}
                onChange={handleChange}
                options={NICOTINE_STRENGTHS}
              />

              <Input
                label="SKU"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Leave empty to auto-generate"
              />

              <Input
                label="Barcode"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                className="md:col-span-2"
                placeholder="e.g., 123456789012"
              />

              <Input
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="md:col-span-2"
                placeholder="Brief description of the product"
              />
            </div>
          </Card>

          <Card title="Stock & Pricing">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Current Stock *"
                name="stock"
                type="number"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                required
                placeholder="100"
              />

              <Input
                label="Minimum Stock Level *"
                name="min_stock"
                type="number"
                value={formData.min_stock}
                onChange={handleChange}
                min="0"
                required
                placeholder="10"
              />

              <Input
                label="Selling Price *"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                min="0"
                required
                placeholder="19.99"
              />

              <Input
                label="Cost Price"
                name="cost_price"
                type="number"
                step="0.01"
                value={formData.cost_price}
                onChange={handleChange}
                min="0"
                placeholder="12.50"
              />
            </div>
          </Card>

          <Card title="Product Image">
            <div className="space-y-4">
              {imagePreview && (
                <div className="relative inline-block">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-48 h-48 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setImageFile(null);
                    }}
                    className="absolute top-2 right-2 p-1 bg-danger rounded-full text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="w-12 h-12 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    Click to upload product image
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    PNG, JPG, WEBP up to 5MB
                  </p>
                </label>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Warning:</strong> If this product contains nicotine, ensure proper labeling and age verification.
                </p>
              </div>
            </div>
          </Card>

          <Card title="Settings">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="w-5 h-5 text-primary rounded"
                id="is_active"
              />
              <label htmlFor="is_active" className="text-sm font-medium">
                Product is active and available for sale
              </label>
            </div>
          </Card>

          <div className="flex items-center gap-4">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
            </Button>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => navigate('/products')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </PageLayout>
  );
};