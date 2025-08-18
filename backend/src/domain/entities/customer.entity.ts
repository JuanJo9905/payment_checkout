import { Email } from '../value-objects/email';
import { Address } from '../value-objects/address';

export class Customer {
  constructor(
    public readonly id: string,
    public readonly email: Email,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly phone?: string,
    public addresses: Address[] = [],
    public readonly createdAt?: Date,
  ) {
    this.validate();
  }

  static create(data: {
    id?: string;
    email: Email;
    firstName: string;
    lastName: string;
    phone?: string;
    addresses?: Address[];
  }): Customer {
    return new Customer(
      data.id || this.generateId(),
      data.email,
      data.firstName,
      data.lastName,
      data.phone,
      data.addresses || [],
    );
  }

  addAddress(address: Address): void {
    this.addresses.push(address);
  }

  updateAddress(index: number, address: Address): void {
    if (index >= 0 && index < this.addresses.length) {
      this.addresses[index] = address;
    }
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  private validate(): void {
    if (!this.firstName) throw new Error('First name is required');
    if (!this.lastName) throw new Error('Last name is required');
    if (!this.email) throw new Error('Email is required');
  }

  private static generateId(): string {
    return require('uuid').v4();
  }
}
