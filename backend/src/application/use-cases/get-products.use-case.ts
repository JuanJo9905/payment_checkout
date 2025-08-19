import { Injectable } from '@nestjs/common';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { Result } from '../../shared/utils/result';
import { Railway } from '../../shared/utils/railway';

export interface GetProductsResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

@Injectable()
export class GetProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(): Promise<Result<GetProductsResponse[]>> {
    const railway = Railway.of({})
      .bind(this.getProducts.bind(this))
      .map(this.mapToResponse.bind(this)) as Railway<GetProductsResponse[]>;
    
    return railway.execute();
  }

  private async getProducts(_: any): Promise<Result<any>> {
    const result = await this.productRepository.findAll();
    if (result.isFailure) {
      return Result.fail(result.error);
    }
    return Result.ok({ products: result.getValue() });
  }

  private mapToResponse(context: any): GetProductsResponse[] {
    return context.products.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
    }));
  }
}
