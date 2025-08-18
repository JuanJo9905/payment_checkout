export type DeliveryStatusType = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export class Delivery {
  constructor(
    public readonly id: string,
    public readonly transactionId: string,
    public readonly customerId: string,
    public readonly addressId: string,
    public status: DeliveryStatusType,
    public readonly trackingNumber?: string,
    public readonly estimatedDeliveryDate?: Date,
    public readonly createdAt?: Date,
    public readonly updatedAt?: Date,
  ) {
    this.validate();
  }

  static create(data: {
    id?: string;
    transactionId: string;
    customerId: string;
    addressId: string;
    status?: DeliveryStatusType;
    trackingNumber?: string;
    estimatedDeliveryDate?: Date;
  }): Delivery {
    return new Delivery(
      data.id || this.generateId(),
      data.transactionId,
      data.customerId,
      data.addressId,
      data.status || 'PENDING',
      data.trackingNumber,
      data.estimatedDeliveryDate,
    );
  }

  updateStatus(newStatus: DeliveryStatusType): void {
    this.validateStatusTransition(newStatus);
    this.status = newStatus;
  }

  private validate(): void {
    if (!this.transactionId) throw new Error('Transaction ID is required');
    if (!this.customerId) throw new Error('Customer ID is required');
    if (!this.addressId) throw new Error('Address ID is required');
  }

  private validateStatusTransition(newStatus: DeliveryStatusType): void {
    const validTransitions: Record<DeliveryStatusType, DeliveryStatusType[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['SHIPPED', 'CANCELLED'],
      SHIPPED: ['DELIVERED'],
      DELIVERED: [],
      CANCELLED: [],
    };

    if (!validTransitions[this.status].includes(newStatus)) {
      throw new Error(`Invalid status transition from ${this.status} to ${newStatus}`);
    }
  }

  private static generateId(): string {
    return require('uuid').v4();
  }
}
