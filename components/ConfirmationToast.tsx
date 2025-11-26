// Confirmation Toast Component
import React, { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';

interface ConfirmationToastProps {
  message: string;
  show: boolean;
  onClose: () => void;
  duration?: number;
}

export const ConfirmationToast: React.FC<ConfirmationToastProps> = ({ 
  message, 
  show, 
  onClose, 
  duration = 3000 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setTimeout(() => setIsAnimating(true), 10);

      const timer = setTimeout(() => {
        setIsAnimating(false);
        setTimeout(() => {
          setIsVisible(false);
          onClose();
        }, 300);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  if (!isVisible) return null;

  return (
    <div 
      className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
        isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}
    >
      <div className="bg-gradient-to-r from-lime to-emerald-400 text-black px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border-2 border-lime/50">
        <div className="bg-white/90 rounded-full p-1">
          <CheckCircle size={24} className="text-emerald-600" />
        </div>
        <div>
          <p className="font-bold text-lg">{message}</p>
          <p className="text-sm opacity-80">We'll remind you! 🎂</p>
        </div>
      </div>
    </div>
  );
};
