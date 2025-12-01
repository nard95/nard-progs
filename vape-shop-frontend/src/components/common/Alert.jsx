import { AlertCircle, CheckCircle, XCircle, Info, X } from 'lucide-react';

export const Alert = ({ type = 'info', message, onClose }) => {
  const config = {
    success: {
      icon: CheckCircle,
      classes: 'bg-green-50 border-green-200 text-green-800'
    },
    error: {
      icon: XCircle,
      classes: 'bg-red-50 border-red-200 text-red-800'
    },
    warning: {
      icon: AlertCircle,
      classes: 'bg-orange-50 border-orange-200 text-orange-800'
    },
    info: {
      icon: Info,
      classes: 'bg-blue-50 border-blue-200 text-blue-800'
    }
  };

  const { icon: Icon, classes } = config[type];

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${classes}`}>
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <p className="flex-1">{message}</p>
      {onClose && (
        <button onClick={onClose} className="flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};