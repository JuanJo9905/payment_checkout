import React from 'react';
import { Minus, Plus } from 'lucide-react';
import Button from '../common/Button';

// Estructura
interface QuantitySelectorProps {
  quantity: number;
  maxQuantity: number;
  onQuantityChange: (quantity: number) => void;
  disabled?: boolean;
}
const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  maxQuantity,
  onQuantityChange,
  disabled = false,
}) => {
  // Disminuir cantidad
  const handleDecrease = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };
  // Aumentar cantidad
  const handleIncrease = () => {
    if (quantity < maxQuantity) {
      onQuantityChange(quantity + 1);
    }
  };
  // Manejo de cantidad personalizada 
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value >= 1 && value <= maxQuantity) {
      onQuantityChange(value);
    }
  };
  // Renderizado
  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">Quantity:</span>
      <div className="flex items-center border border-gray-300 rounded-lg">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDecrease}
          disabled={disabled || quantity <= 1}
          className="px-2 py-1 border-0 rounded-l-lg rounded-r-none">
          <Minus className="h-4 w-4" />
        </Button>
        
        <input
          type="number"
          min="1"
          max={maxQuantity}
          value={quantity}
          onChange={handleInputChange}
          disabled={disabled}
          className="w-16 px-2 py-1 text-center border-0 focus:outline-none focus:ring-0"
        />
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleIncrease}
          disabled={disabled || quantity >= maxQuantity}
          className="px-2 py-1 border-0 rounded-r-lg rounded-l-none">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      {maxQuantity > 0 && (
        <span className="text-xs text-gray-500"> Max: {maxQuantity}</span>
      )}
    </div>
  );
};

export default QuantitySelector;