import { api } from './api';
import { PaymentData, Transaction, APIResponse } from '../types';
// Envia las solicitudes para crear una transaccion
export const paymentService = {
  async createTransaction(paymentData: PaymentData): Promise<Transaction> {
    try {
      const response = await api.post<APIResponse<Transaction>>('/transactions', {
        amount: paymentData.amount,
        currency: paymentData.currency,
        customer: paymentData.customer,
        deliveryAddress: paymentData.deliveryAddress,
      });
      
      if (!response.data.data) {
        throw new Error('Error al crear la transaccion');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error al crear la transaccion:', error);
      throw new Error('Error al crear la transaccion:');
    }
  },
  // Procesamiento del pago
  async processPayment(data: {
    transactionId: string;
    paymentData: PaymentData;
  }): Promise<{ transactionId: string; status: string }> {
    try {
      const response = await api.post(`/transactions/${data.transactionId}/process-payment`, {
        creditCard: data.paymentData.creditCard,
        amount: data.paymentData.amount,
      });

      return {
        transactionId: data.transactionId,
        status: response.data.status || 'APPROVED',
      };
    } catch (error) {
      console.error('Error al procesar el pago:', error);
      throw new Error('Error procesando el pago');
    }
  },
};