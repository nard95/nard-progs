import { STOCK_STATUS } from '../../utils/constants';

export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'bg-blue-100 text-blue-800',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    secondary: 'bg-gray-100 text-gray-800'
  };

  return (
    <span className={`badge ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const StockBadge = ({ status }) => {
  const statusConfig = STOCK_STATUS[status] || STOCK_STATUS.good;
  
  return (
    <Badge variant={statusConfig.color}>
      {statusConfig.label}
    </Badge>
  );
};