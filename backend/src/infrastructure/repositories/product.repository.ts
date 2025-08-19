import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { Product } from '../../domain/entities/product.entity';
import { ProductEntity } from '../database/entities/product.entity';
import { Result } from '../../shared/utils/result';

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  async findById(id: string): Promise<Result<Product | null>> {
    try {
      const productEntity = await this.productRepository.findOne({ where: { id } });
      
      if (!productEntity) {
        return Result.ok(null);
      }

      const product = this.toDomain(productEntity);
      return Result.ok(product);
    } catch (error) {
      return Result.fail(`Failed to find product: ${error.message}`);
    }
  }

  async findAll(): Promise<Result<Product[]>> {
    try {
      const productEntities = await this.productRepository.find();
      const products = productEntities.map(entity => this.toDomain(entity));
      return Result.ok(products);
    } catch (error) {
      return Result.fail(`Failed to find products: ${error.message}`);
    }
  }

  async save(product: Product): Promise<Result<Product>> {
    try {
      const productEntity = this.toEntity(product);
      const savedEntity = await this.productRepository.save(productEntity);
      const savedProduct = this.toDomain(savedEntity);
      return Result.ok(savedProduct);
    } catch (error) {
      return Result.fail(`Failed to save product: ${error.message}`);
    }
  }

  async updateStock(id: string, newStock: number): Promise<Result<void>> {
    try {
      await this.productRepository.update(id, { stock: newStock });
      return Result.ok();
    } catch (error) {
      return Result.fail(`Failed to update stock: ${error.message}`);
    }
  }

  private toDomain(entity: ProductEntity): Product {
    return Product.create({
      id: entity.id,
      name: entity.name,
      description: entity.description,
      price: Number(entity.price),
      stock: entity.stock,
      imageUrl: entity.imageUrl || undefined,
    });
  }

  private toEntity(product: Product): ProductEntity {
    const entity = new ProductEntity();
    entity.id = product.id;
    entity.name = product.name;
    entity.description = product.description;
    entity.price = product.price;
    entity.stock = product.stock;
    entity.imageUrl = product.imageUrl || null;
    return entity;
  }
}
