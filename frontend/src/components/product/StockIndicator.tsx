import React from 'react';
import { Package, AlertTriangle } from 'lucide-react';

// Estructura
interface StockIndicatorProps {
  stock: number;
  showIcon?: boolean;
  size?: 'sm' | 'md';
}

// Muestra el stock del producto
const StockIndicator: React.FC<StockIndicatorProps> = ({
  stock,
  showIcon = true,
  size = 'sm',
}) => {
  const getStockStatus = () => {
    if (stock === 0) return { text: 'Out of Stock', color: 'text-red-600', bgColor: 'bg-red-100' };
    if (stock <= 5) return { text: `Low Stock (${stock})`, color: 'text-orange-600', bgColor: 'bg-orange-100' };
    return { text: `In Stock (${stock})`, color: 'text-green-600', bgColor: 'bg-green-100' };
  };
  // Estilos con tailwind
  const status = getStockStatus();
  const iconSize = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4';
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';
  // Renderizado
  return (
    <div className={`inline-flex items-center px-2 py-1 rounded-full ${status.bgColor}`}>
      {showIcon && (
        <span className={`mr-1 ${status.color}`}>
          {stock === 0 ? (
            <AlertTriangle className={iconSize} />
          ) : (
            <Package className={iconSize} />
          )}
        </span>
      )}
      <span className={`font-medium ${status.color} ${textSize}`}>
        {status.text}
      </span>
    </div>
  );
};

export default StockIndicator;