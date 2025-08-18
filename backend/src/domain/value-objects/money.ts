export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: string,
  ) {
    this.validate();
  }

  static create(amount: number, currency: string): Money {
    return new Money(amount, currency);
  }

  add(other: Money): Money {
    this.ensureSameCurrency(other);
    return new Money(this.amount + other.amount, this.currency);
  }

  private validate(): void {
    if (this.amount < 0) throw new Error('Amount cannot be negative');
    if (!this.currency) throw new Error('Currency is required');
  }

  private ensureSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error('Cannot operate with different currencies');
    }
  }
}
