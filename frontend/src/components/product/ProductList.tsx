import React from 'react';
import { Product } from '../../types';
import ProductCard from './ProductCard';
import Loader from '../common/Loader';

// Estructura
interface ProductListProps {
  products: Product[];
  selectedProduct: Product | null;
  onSelectProduct: (product: Product) => void;
  loading?: boolean;
}
const ProductList: React.FC<ProductListProps> = ({
  products,
  selectedProduct,
  onSelectProduct,
  loading = false,
}) => {
  // Estado de carga
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader size="lg" text="Loading products..." />
      </div>
    );
  }
  // Mensaje cuando la lista esta vacia
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg mb-2">No hay productos disponibles</div>
        <p className="text-gray-400">Por favor intenta mas tarde</p>
      </div>
    );
  }
  // Renderizado principal
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onSelectProduct}
          isSelected={selectedProduct?.id === product.id}
        />
      ))}
    </div>
  );
};

export default ProductList;