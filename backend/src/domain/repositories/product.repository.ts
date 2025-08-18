import { Product } from '../entities/product.entity';
import { Result } from '../../shared/utils/result';

export abstract class ProductRepository {
  abstract findById(id: string): Promise<Result<Product | null>>;
  abstract findAll(): Promise<Result<Product[]>>;
  abstract save(product: Product): Promise<Result<Product>>;
  abstract updateStock(id: string, newStock: number): Promise<Result<void>>;
}
