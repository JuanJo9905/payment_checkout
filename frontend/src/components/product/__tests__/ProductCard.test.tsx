// src/components/product/__tests__/ProductCard.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../../test/utils/test-utils';
import ProductCard from '../ProductCard';
import { Product } from '../../../types';

// Producto de prueba
const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A test product',
  price: 29990,
  stock: 10,
  image: 'https://via.placeholder.com/300',
  category: 'electronics',
};

// Verifica que la informacion de la tarjeta sea visible
describe('ProductCard', () => {
  it('Renderiza la informacion del producto', () => {
    const onSelect = vi.fn();
    render(<ProductCard product={mockProduct} onSelect={onSelect} />);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('A test product')).toBeInTheDocument();
    expect(screen.getByText('$29.990')).toBeInTheDocument();
  });
  it('Llamada al onSelect al clickear el producto', () => {
    const onSelect = vi.fn();
    render(<ProductCard product={mockProduct} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Select Product'));
    expect(onSelect).toHaveBeenCalledWith(mockProduct);
  });
  it('Muestra el estado sin stock', () => {
    const outOfStockProduct = { ...mockProduct, stock: 0 };
    const onSelect = vi.fn();
    render(<ProductCard product={outOfStockProduct} onSelect={onSelect} />);
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });
});