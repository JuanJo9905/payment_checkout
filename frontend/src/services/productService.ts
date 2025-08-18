import { api } from './api';
import { Product, APIResponse } from '../types';

// Fetch a los productos
export const productService = {
  async getProducts(): Promise<Product[]> {
    try {
      const response = await api.get<APIResponse<Product[]>>('/products');
      return response.data.data || [];
    } catch (error) {
      console.error('Error al traer los productos:', error);
      throw new Error('Error al traer los productos');
    }
  },
  // Obtener productos especificos
  async getProductById(id: string): Promise<Product> {
    try {
      const response = await api.get<APIResponse<Product>>(`/products/${id}`);
      if (!response.data.data) {
        throw new Error('Product not found');
      }
      return response.data.data;
    } catch (error) {
      console.error('Error al traer el producto:', error);
      throw new Error('Error trayendo el producto');
    }
  },
};