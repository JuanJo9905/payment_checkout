import React from 'react';
import { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';
import Button from '../common/Button';
import StockIndicator from './StockIndicator';

// Estructura
interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  isSelected?: boolean;
}
const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  isSelected = false,
}) => {
  const isOutOfStock = product.stock === 0;

  return (
    <Card 
      className={`transition-all duration-200 cursor-pointer hover:shadow-lg 
        ${isSelected ? 'ring-2 ring-blue-500' : ''} ${isOutOfStock ? 'opacity-60' : ''}`}
      padding="none"
    >
      <div onClick={() => !isOutOfStock && onSelect(product)}>
        {/* Imagen del producto */}
        <div className="aspect-square overflow-hidden rounded-t-lg bg-gray-100">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        </div>

        {/* Informacion y precio del producto */}
        <div className="p-4">
          <div className="mb-2">
            <h3 className="font-semibold text-gray-900 text-lg line-clamp-2">
              {product.name}
            </h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {product.description}
            </p>
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xl font-bold text-blue-600">
              {formatCurrency(product.price)}
            </span>
            <StockIndicator stock={product.stock} />
          </div>
          {/* Seleccion del producto */}
          <Button
            fullWidth
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            variant={isSelected ? 'secondary' : 'primary'}
          >
            {isOutOfStock ? 'Out of Stock' : isSelected ? 'Selected' : 'Select Product'}
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ProductCard;