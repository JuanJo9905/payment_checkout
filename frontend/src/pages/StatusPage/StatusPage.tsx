// src/pages/StatusPage/StatusPage.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks/hooks';
import { clearCart } from '../../store/slices/cartSlice';
import { clearDeliveryInfo } from '../../store/slices/customerSlice';
import { clearPaymentData } from '../../store/slices/paymentSlice';
import { setCurrentStep } from '../../store/slices/uiSlice';
import { updateProductStock } from '../../store/slices/productSlice';
import TransactionStatus from '../../components/summary/TransactionStatus';
import Button from '../../components/common/Button';
import { ROUTES } from '../../constants';

const StatusPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { status, transactionId, error } = useAppSelector(state => state.payment);
  const { item: cartItem, fees } = useAppSelector(state => state.cart);
  // Estado de la compra
  useEffect(() => {
    dispatch(setCurrentStep('status'));
    
    // Actualiza el stock del producto si el pago fue exitoso
    if (status === 'success' && cartItem) {
      const newStock = cartItem.product.stock - cartItem.quantity;
      dispatch(updateProductStock({
        id: cartItem.product.id,
        stock: Math.max(0, newStock),
      }));
    }
  }, [dispatch, status, cartItem]);
  const calculateTotal = () => {
    if (!cartItem) return 0;
    const subtotal = cartItem.product.price * cartItem.quantity;
    return subtotal + fees.baseFee + fees.deliveryFee;
  };

  // Limpiar la informacion del pago
  const handleStartOver = () => {
    dispatch(clearCart());
    dispatch(clearDeliveryInfo());
    dispatch(clearPaymentData());
    
    // Navegacion a los productos
    navigate(ROUTES.PRODUCTS);
  };

  const handleTryAgain = () => {
    // Guarda la informacion del carrito y entrega (Solo limpia la informacion del pago)
    dispatch(clearPaymentData());
    navigate(ROUTES.PRODUCTS);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Boton para retroceder a los productos */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(ROUTES.PRODUCTS)}
            className="flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a productos
          </Button>
        </div>

        {/* Display del estado */}
        <div className="mb-8">
          <TransactionStatus
            // Manejo de estado cuando llega idle 
            status={status === 'idle' ? 'pending' : status}
            transactionId={transactionId || undefined}
            amount={calculateTotal()}
            error={error || undefined}
          />
        </div>

        {/* Botones de reinicio */}
        <div className="max-w-md mx-auto space-y-3">
          {status === 'success' && (
            <Button
              onClick={handleStartOver}
              fullWidth
              size="lg"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Volver a comprar
            </Button>
          )}

          {status === 'failed' && (
            <>
              <Button
                onClick={handleTryAgain}
                fullWidth
                size="lg"
              >
                Volver a intentar
              </Button>
              <Button
                onClick={handleStartOver}
                variant="outline"
                fullWidth
                size="lg"
              >
                Volver a empezar
              </Button>
            </>
          )}

          {(status === 'processing' || status === 'idle') && (
            <Button
              onClick={() => navigate(ROUTES.PRODUCTS)}
              variant="outline"
              fullWidth
              size="lg"
            >
              Seguir comprando
            </Button>
          )}
        </div>

        {/* Informacion post compra */}
        {status === 'success' && (
          <div className="text-center mt-8">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 max-w-md mx-auto">
              <h3 className="font-semibold text-green-900 mb-2">¿Que sigue?</h3>
              <div className="text-sm text-green-800 space-y-1">
                <p>Tu orden ha sido confirmada</p>
                <p>Pronto recibiras un correo con la confirmación de la compra</p>
                <p>Te notificaremos cuando tu orden sea despachada</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatusPage;