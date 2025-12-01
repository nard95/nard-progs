import { Bell, Search, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { productService } from '../../services/productService';
import { useNavigate } from 'react-router-dom';

export const Header = ({ title, subtitle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState({ counts: { low: 0, out: 0 } });
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const data = await productService.getAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const totalAlerts = alerts.counts.low + alerts.counts.out;

  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-sidebar">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary w-64"
            />
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Bell className="w-6 h-6 text-gray-600" />
              {totalAlerts > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-danger text-white text-xs rounded-full flex items-center justify-center">
                  {totalAlerts}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                <div className="px-4 py-2 border-b border-gray-200">
                  <h3 className="font-semibold">Stock Alerts</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {alerts.counts.out > 0 && (
                    <div
                      onClick={() => {
                        navigate('/products?status=out');
                        setShowNotifications(false);
                      }}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer"
                    >
                      <p className="text-sm font-medium text-danger">
                        {alerts.counts.out} Out of Stock
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Products need immediate restocking
                      </p>
                    </div>
                  )}
                  {alerts.counts.low > 0 && (
                    <div
                      onClick={() => {
                        navigate('/products?status=low');
                        setShowNotifications(false);
                      }}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer"
                    >
                      <p className="text-sm font-medium text-alert">
                        {alerts.counts.low} Low Stock
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Products below minimum stock level
                      </p>
                    </div>
                  )}
                  {totalAlerts === 0 && (
                    <div className="px-4 py-8 text-center text-gray-500">
                      <p className="text-sm">No alerts</p>
                      <p className="text-xs mt-1">All stock levels are healthy</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};