import React, { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks/hooks';
import { fetchProducts, setSelectedProduct } from '../../store/slices/productSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { showPaymentModal, setCurrentStep } from '../../store/slices/uiSlice';
import ProductList from '../../components/product/ProductList';
import QuantitySelector from '../../components/product/QuantitySelector';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';

const ProductPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items: products, selectedProduct, loading } = useAppSelector(state => state.products);
  const { item: cartItem } = useAppSelector(state => state.cart);
  
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(setCurrentStep('product'));
  }, [dispatch]);

  // Menejo de seleccion de productos
  const handleSelectProduct = (product: Product) => {
    dispatch(setSelectedProduct(product));
    setQuantity(1);
  };
  // Añadir productos al carrito
  const handleAddToCart = () => {
    if (!selectedProduct) return;
    dispatch(addToCart({
      product: selectedProduct,
      quantity,
    }));
  };
  // Confirmar el pedido
  const handleProceedToCheckout = () => {
    if (cartItem) {
      dispatch(showPaymentModal());
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Selecciona tu producto
          </h1>
          <p className="text-gray-600">
            Agrega un producto a tu carrito para empezar la compra
          </p>
        </div>

        {/* Grid de productos  */}
        <div className="mb-8">
          <ProductList
            products={products}
            selectedProduct={selectedProduct}
            onSelectProduct={handleSelectProduct}
            loading={loading}
          />
        </div>

        {/* Detalles del producto */}
        {selectedProduct && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 sm:relative sm:border-0 sm:shadow-none sm:bg-transparent sm:p-0">
            <Card className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{selectedProduct.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{selectedProduct.description}</p>
                  <p className="text-lg font-bold text-blue-600">
                    {formatCurrency(selectedProduct.price)}
                  </p>
                </div>

                <div className="flex flex-col space-y-3 w-full sm:w-auto">
                  <QuantitySelector
                    quantity={quantity}
                    maxQuantity={selectedProduct.stock}
                    onQuantityChange={setQuantity}
                    disabled={selectedProduct.stock === 0}
                  />
                  
                  <Button
                    onClick={handleAddToCart}
                    disabled={selectedProduct.stock === 0}
                    className="w-full sm:w-auto"
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Cart
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Resumen de compra */}
        {cartItem && (
          <div className="fixed top-4 right-4 sm:relative sm:top-0 sm:right-0 sm:mt-8">
            <Card className="w-80 sm:w-full max-w-sm mx-auto bg-blue-50 border-blue-200">
              <div className="text-center">
                <h3 className="font-semibold text-blue-900 mb-2">Cart Summary</h3>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-blue-800">
                    {cartItem.product.name} × {cartItem.quantity}
                  </span>
                  <span className="font-semibold text-blue-900">
                    {formatCurrency(cartItem.product.price * cartItem.quantity)}
                  </span>
                </div>
                <Button
                  onClick={handleProceedToCheckout}
                  size="lg"
                  fullWidth
                >
                  Proceder al pago
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;