import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { GetProductsUseCase } from '../../../application/use-cases/get-products.use-case';

@ApiTags('Products')
@Controller('products')  // Cambiar de 'api/products' a solo 'products'
export class ProductController {
  constructor(
    private readonly getProductsUseCase: GetProductsUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all products with current stock' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  async getProducts() {
    console.log('ProductController.getProducts called');
    const result = await this.getProductsUseCase.execute();
    
    if (result.isFailure) {
      return { error: result.error };
    }

    return result.getValue();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product details by ID' })
  @ApiParam({ name: 'id', description: 'Product ID' })
  @ApiResponse({ status: 200, description: 'Product found' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async getProduct(@Param('id') id: string) {
    return { message: `Product ${id} - GetProduct use case not implemented yet` };
  }
}
