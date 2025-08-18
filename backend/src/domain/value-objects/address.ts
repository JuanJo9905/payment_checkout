export class Address {
  constructor(
    public readonly street: string,
    public readonly city: string,
    public readonly state: string,
    public readonly zipCode: string,
    public readonly country: string,
    public readonly phone?: string,
  ) {
    this.validate();
  }

  static create(data: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone?: string;
  }): Address {
    return new Address(
      data.street,
      data.city,
      data.state,
      data.zipCode,
      data.country,
      data.phone,
    );
  }

  getFullAddress(): string {
    return `${this.street}, ${this.city}, ${this.state} ${this.zipCode}, ${this.country}`;
  }

  private validate(): void {
    if (!this.street) throw new Error('Street is required');
    if (!this.city) throw new Error('City is required');
    if (!this.state) throw new Error('State is required');
    if (!this.zipCode) throw new Error('Zip code is required');
    if (!this.country) throw new Error('Country is required');
  }
}
