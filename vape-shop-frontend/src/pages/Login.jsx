import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { AlertTriangle } from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-blue-700 flex items-center justify-center p-4">
      {/* Age Verification Banner */}
      <div className="absolute top-4 left-4 right-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
        <div>
          <p className="font-semibold text-yellow-900">Age Verification Required</p>
          <p className="text-sm text-yellow-800 mt-1">
            You must be 18+ years old to access this system. This product contains nicotine. Nicotine is an addictive chemical.
          </p>
        </div>
      </div>

      <div className="w-full max-w-md mt-24">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
              <span className="text-white font-bold text-3xl">V</span>
            </div>
            <h1 className="text-2xl font-bold text-sidebar">Vape Shop IMS</h1>
            <p className="text-gray-500 mt-2">Inventory Management System</p>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError('')} />
          )}

          <div className="mt-6 space-y-4">
            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@vapeshop.com"
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />

            <Button
              onClick={handleSubmit}
              className="w-full mt-6"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center mb-4">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-primary hover:underline">
                Create Account
              </Link>
            </p>
            
            <p className="text-sm text-gray-500 text-center">
              Demo credentials:<br />
              <span className="font-medium">Admin:</span> admin@vapeshop.com / password<br />
              <span className="font-medium">Staff:</span> staff@vapeshop.com / password
            </p>
          </div>
        </div>

        {/* Warning */}
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800 text-center font-medium">
            ⚠️ Warning: This product contains nicotine. Nicotine is an addictive chemical.
          </p>
        </div>
      </div>
    </div>
  );
};