import { Money } from '../value-objects/money';
import { TransactionStatus } from '../value-objects/transaction-status';

export class Transaction {
  constructor(
    public readonly id: string,
    public readonly customerId: string,
    public readonly productId: string,
    public readonly quantity: number,
    public readonly amount: Money,
    public readonly baseFee: Money,
    public readonly deliveryFee: Money,
    public readonly totalAmount: Money,
    public status: TransactionStatus,
    public wompiTransactionId?: string,
    public paymentData?: any,
    public readonly createdAt?: Date,
    public readonly updatedAt?: Date,
  ) {
    this.validate();
  }

  static create(data: {
    id?: string;
    customerId: string;
    productId: string;
    quantity: number;
    amount: Money;
    baseFee: Money;
    deliveryFee: Money;
    totalAmount: Money;
    status: TransactionStatus;
    wompiTransactionId?: string;
    paymentData?: any;
  }): Transaction {
    return new Transaction(
      data.id || this.generateId(),
      data.customerId,
      data.productId,
      data.quantity,
      data.amount,
      data.baseFee,
      data.deliveryFee,
      data.totalAmount,
      data.status,
      data.wompiTransactionId,
      data.paymentData,
    );
  }

  updateWithPaymentResponse(data: {
    wompiTransactionId: string;
    status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | 'VOIDED';
    paymentData: any;
  }): void {
    this.wompiTransactionId = data.wompiTransactionId;
    this.status = TransactionStatus.create(data.status);
    this.paymentData = data.paymentData;
  }

  updateStatus(newStatus: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | 'VOIDED'): void {
    this.status = TransactionStatus.create(newStatus);
  }

  private validate(): void {
    if (!this.customerId) throw new Error('Customer ID is required');
    if (!this.productId) throw new Error('Product ID is required');
    if (this.quantity <= 0) throw new Error('Quantity must be greater than 0');
    if (!this.amount) throw new Error('Amount is required');
    if (!this.totalAmount) throw new Error('Total amount is required');
  }

  private static generateId(): string {
    return require('uuid').v4();
  }
}
