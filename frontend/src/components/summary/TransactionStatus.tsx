import React from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import Card from '../common/Card';

// Estructura
interface TransactionStatusProps {
  status: 'success' | 'failed' | 'processing' | 'pending';
  transactionId?: string;
  amount?: number;
  error?: string;
}
// Informacion del estado de la transaccion
const TransactionStatus: React.FC<TransactionStatusProps> = ({
  status,
  transactionId,
  amount,
  error,
}) => {
  const getStatusConfig = () => {
    // Manejo de los estados de pago
    switch (status) {
      case 'success':
        return {
          icon: <CheckCircle className="h-16 w-16 text-green-500" />,
          title: 'Pago Exitoso!',
          message: 'Tu orden ha sido confirmada y sera procesada pronto.',
          bgColor: 'bg-green-50',
          titleColor: 'text-green-900',
          messageColor: 'text-green-700',
        };
      case 'failed':
        return {
          icon: <XCircle className="h-16 w-16 text-red-500" />,
          title: 'Pago Fallido',
          message: error || 'Ocurrio un problema al procesar el pago, por favor intenta mas tarde.',
          bgColor: 'bg-red-50',
          titleColor: 'text-red-900',
          messageColor: 'text-red-700',
        };
      case 'processing':
        return {
          icon: <Clock className="h-16 w-16 text-blue-500 animate-pulse" />,
          title: 'Procesando pago...',
          message: 'Por favor espera mientras procesamos tu pago.',
          bgColor: 'bg-blue-50',
          titleColor: 'text-blue-900',
          messageColor: 'text-blue-700',
        };
      default:
        return {
          icon: <Clock className="h-16 w-16 text-gray-500" />,
          title: 'Pago pendiente',
          message: 'Tu pago esta siendo procesado.',
          bgColor: 'bg-gray-50',
          titleColor: 'text-gray-900',
          messageColor: 'text-gray-700',
        };
    }
  };
  // Obtencion del estado
  const config = getStatusConfig();
  // Renderizado
  return (
    <Card className="text-center max-w-md mx-auto">
      <div className={`rounded-lg p-6 ${config.bgColor}`}>
        <div className="flex justify-center mb-4">
          {config.icon}
        </div>
        <h2 className={`text-xl font-semibold mb-2 ${config.titleColor}`}>
          {config.title}
        </h2>
        <p className={`${config.messageColor} mb-4`}>
          {config.message}
        </p>
        {amount && (
          <div className="text-lg font-semibold text-gray-900 mb-2">
            Amount: {formatCurrency(amount)}
          </div>
        )}
        {transactionId && (
          <div className="text-sm text-gray-600">
            Transaction ID: {transactionId}
          </div>
        )}
      </div>
    </Card>
  );
};

export default TransactionStatus;