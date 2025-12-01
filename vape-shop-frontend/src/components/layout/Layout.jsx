import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export const Layout = () => {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-20">
        <Outlet />
      </div>
    </div>
  );
};