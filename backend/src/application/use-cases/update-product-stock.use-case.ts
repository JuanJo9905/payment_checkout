import { Injectable, Logger } from '@nestjs/common';
import { Result } from '../../shared/utils/result';

export interface UpdateProductStockCommand {
  productId: string;
  quantity: number;
  operation: 'INCREASE' | 'DECREASE';
  reason?: string;
}

export interface UpdateProductStockResult {
  productId: string;
  previousStock: number;
  newStock: number;
  quantityChanged: number;
}

@Injectable()
export class UpdateProductStockUseCase {
  private readonly logger = new Logger(UpdateProductStockUseCase.name);

  constructor() {}

  async execute(command: UpdateProductStockCommand): Promise<Result<UpdateProductStockResult>> {
    this.logger.debug(`Updating stock for product: ${command.productId} (${command.operation} ${command.quantity})`);

    try {
      // Validate command
      if (!command.productId) {
        return Result.fail('Product ID is required');
      }

      if (!command.quantity || command.quantity <= 0) {
        return Result.fail('Quantity must be greater than 0');
      }

      if (!['INCREASE', 'DECREASE'].includes(command.operation)) {
        return Result.fail('Operation must be INCREASE or DECREASE');
      }

      // For now, simulate stock update
      // In a real implementation, you would:
      // 1. Get the product from repository
      // 2. Validate current stock
      // 3. Update the stock based on operation
      // 4. Save the updated product
      // 5. Return the result

      const previousStock = 100; // Simulated current stock
      let newStock: number;

      if (command.operation === 'INCREASE') {
        newStock = previousStock + command.quantity;
      } else {
        newStock = Math.max(0, previousStock - command.quantity); // Prevent negative stock
      }

      this.logger.log(`Stock updated for product ${command.productId}: ${previousStock} -> ${newStock}`);

      const result: UpdateProductStockResult = {
        productId: command.productId,
        previousStock,
        newStock,
        quantityChanged: command.quantity
      };

      return Result.ok(result);

    } catch (error) {
      this.logger.error(`Failed to update product stock: ${error.message}`);
      return Result.fail(`Failed to update product stock: ${error.message}`);
    }
  }
}
