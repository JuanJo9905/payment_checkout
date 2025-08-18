export type TransactionStatusType = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | 'VOIDED';

export class TransactionStatus {
  constructor(public readonly value: TransactionStatusType) {
    this.validate();
  }

  static create(status: TransactionStatusType): TransactionStatus {
    return new TransactionStatus(status);
  }

  isPending(): boolean {
    return this.value === 'PENDING';
  }

  isApproved(): boolean {
    return this.value === 'APPROVED';
  }

  private validate(): void {
    const validStatuses: TransactionStatusType[] = ['PENDING', 'APPROVED', 'DECLINED', 'ERROR', 'VOIDED'];
    if (!validStatuses.includes(this.value)) {
      throw new Error(`Invalid transaction status: ${this.value}`);
    }
  }
}
