import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ArrowLeftRight, 
  FolderOpen,
  FileText,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { logout, isAdmin } = useAuth();

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/products', icon: Package, label: 'Products' },
    { to: '/stock-movements', icon: ArrowLeftRight, label: 'Stock' },
    { to: '/categories', icon: FolderOpen, label: 'Categories', adminOnly: true },
    { to: '/reports', icon: FileText, label: 'Reports' },
  ];

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-20 bg-sidebar shadow-lg z-40 flex flex-col">
      {/* Logo */}
      <div className="h-20 flex items-center justify-center border-b border-gray-700">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-xl">V</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8">
        <ul className="space-y-2">
          {navItems.map((item) => {
            if (item.adminOnly && !isAdmin()) return null;
            
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center py-4 px-2 text-gray-400 hover:text-white hover:bg-gray-700 transition-all group relative ${
                      isActive ? 'text-white bg-gray-700' : ''
                    }`
                  }
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs mt-1">{item.label}</span>
                  
                  {/* Tooltip */}
                  <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    {item.label}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full flex flex-col items-center justify-center py-4 px-2 text-gray-400 hover:text-white hover:bg-gray-700 transition-all"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-xs mt-1">Logout</span>
        </button>
      </div>
    </aside>
  );
};