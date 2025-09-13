import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, X, Info, XCircle } from 'lucide-react';

const StatusMessage = ({ type, message, onClose, autoClose = true, duration = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      if (onClose) onClose();
    }, 300); 
  }, [onClose]);

  useEffect(() => {
    if (autoClose && duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, handleClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5" />;
      case 'error':
        return <XCircle className="h-5 w-5" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5" />;
      case 'info':
        return <Info className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  const getStyles = () => {
    const baseStyles = "border rounded-lg p-4 mb-6 shadow-sm";
    const animationStyles = isVisible 
      ? "transform translate-x-0 opacity-100" 
      : "transform translate-x-full opacity-0";
    
    switch (type) {
      case 'success':
        return `${baseStyles} bg-green-50 border-green-200 text-green-800 ${animationStyles}`;
      case 'error':
        return `${baseStyles} bg-red-50 border-red-200 text-red-800 ${animationStyles}`;
      case 'warning':
        return `${baseStyles} bg-yellow-50 border-yellow-200 text-yellow-800 ${animationStyles}`;
      case 'info':
        return `${baseStyles} bg-blue-50 border-blue-200 text-blue-800 ${animationStyles}`;
      default:
        return `${baseStyles} bg-gray-50 border-gray-200 text-gray-800 ${animationStyles}`;
    }
  };

  const getProgressBarColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-600';
      case 'error':
        return 'bg-red-600';
      case 'warning':
        return 'bg-yellow-600';
      case 'info':
        return 'bg-blue-600';
      default:
        return 'bg-gray-600';
    }
  };

  if (!isVisible && !autoClose) return null;

  return (
    <div className={`${getStyles()} transition-all duration-300 ease-in-out relative overflow-hidden`}>
      {/* Progress bar for auto-close */}
      {autoClose && duration > 0 && (
        <div className="absolute bottom-0 left-0 h-1 bg-black bg-opacity-10 w-full">
          <div 
            className={`h-full ${getProgressBarColor()} transition-all ease-linear`}
            style={{
              width: '100%',
              animation: `shrink ${duration}ms linear`
            }}
          />
        </div>
      )}

      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">
            {getIcon()}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium leading-5">
              {message}
            </p>
          </div>
        </div>
        
        {onClose && (
          <button
            onClick={handleClose}
            className="flex-shrink-0 ml-4 text-current hover:opacity-75 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current rounded"
          >
            <span className="sr-only">Close</span>
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <style jsx>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

export default StatusMessage;