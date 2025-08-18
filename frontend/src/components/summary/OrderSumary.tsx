import React from 'react';
import { useAppSelector } from '../../store/hooks/hooks';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';

// Manejo del estado global
const OrderSummary: React.FC = () => {
  const { item, fees } = useAppSelector(state => state.cart);
  const { deliveryInfo } = useAppSelector(state => state.customer);
  // Validacion inicial del item
  if (!item) return null;
  // Calculo de precios
  const subtotal = item.product.price * item.quantity;
  const total = subtotal + fees.baseFee + fees.deliveryFee;

  // Renderizado
  return (
    <Card className="w-full max-w-md mx-auto">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
      {/* Detalles del producto */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center space-x-3">
          <img
            src={item.product.image}
            alt={item.product.name}
            className="w-16 h-16 object-cover rounded-lg"
          />
          <div className="flex-1">
            <h4 className="font-medium text-gray-900">{item.product.name}</h4>
            <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
            <p className="text-sm font-medium text-blue-600">
              {formatCurrency(item.product.price)} each
            </p>
          </div>
        </div>
      </div>

      <div className="border-t pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium">{formatCurrency(subtotal)}</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Base Fee</span>
          <span className="font-medium">{formatCurrency(fees.baseFee)}</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Delivery Fee</span>
          <span className="font-medium">{formatCurrency(fees.deliveryFee)}</span>
        </div>
        
        <div className="border-t pt-2 flex justify-between font-semibold text-lg">
          <span>Total</span>
          <span className="text-blue-600">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Informacion de entrega */}
      {deliveryInfo && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium text-gray-900 mb-2">Delivery Address</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>{deliveryInfo.fullName}</p>
            <p>{deliveryInfo.address}</p>
            <p>{deliveryInfo.city}, {deliveryInfo.zipCode}</p>
            <p>{deliveryInfo.phone}</p>
          </div>
        </div>
      )}
    </Card>
  );
};

export default OrderSummary;