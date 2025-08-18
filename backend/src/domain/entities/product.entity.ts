export class Product {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly price: number,
    public stock: number,
    public readonly imageUrl?: string,
  ) {
    this.validate();
  }

  static create(data: {
    id?: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    imageUrl?: string;
  }): Product {
    return new Product(
      data.id || this.generateId(),
      data.name,
      data.description,
      data.price,
      data.stock,
      data.imageUrl,
    );
  }

  updateStock(newStock: number): void {
    if (newStock < 0) {
      throw new Error('Stock cannot be negative');
    }
    this.stock = newStock;
  }

  private validate(): void {
    if (!this.name) throw new Error('Product name is required');
    if (!this.description) throw new Error('Product description is required');
    if (this.price <= 0) throw new Error('Product price must be positive');
    if (this.stock < 0) throw new Error('Product stock cannot be negative');
  }

  private static generateId(): string {
    return require('uuid').v4();
  }
}
