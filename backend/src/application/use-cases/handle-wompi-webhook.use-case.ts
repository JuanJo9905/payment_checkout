import { Injectable, Logger } from '@nestjs/common';
import { Result } from '../../shared/utils/result';
import { WompiAdapter, WebhookPayload } from '../../infrastructure/adapters/wompi.adapter';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status';
import { CreateDeliveryUseCase } from './create-delivery.use-case';
import { UpdateProductStockUseCase } from './update-product-stock.use-case';

export interface HandleWebhookCommand {
  payload: string;
  signature: string;
  timestamp: string;
  webhookData: WebhookPayload;
}

export interface HandleWebhookResult {
  transaction: Transaction;
  deliveryCreated: boolean;
  stockUpdated: boolean;
  status: TransactionStatus;
}

@Injectable()
export class HandleWompiWebhookUseCase {
  private readonly logger = new Logger(HandleWompiWebhookUseCase.name);

  constructor(
    private readonly wompiAdapter: WompiAdapter,
    private readonly transactionRepository: TransactionRepository,
    private readonly createDeliveryUseCase: CreateDeliveryUseCase,
    private readonly updateProductStockUseCase: UpdateProductStockUseCase,
  ) {}

  async execute(command: HandleWebhookCommand): Promise<Result<HandleWebhookResult>> {
    this.logger.debug(`Processing webhook for transaction: ${command.webhookData.data.transaction.id}`);

    try {
      // 1. Validate webhook signature
      const signatureResult = this.wompiAdapter.verifyWebhookSignature(
        command.payload,
        command.signature,
        command.timestamp
      );

      if (signatureResult.isFailure) {
        return Result.fail(`Invalid webhook signature: ${signatureResult.error}`);
      }

      const isValidSignature = signatureResult.value;
      if (!isValidSignature) {
        return Result.fail('Invalid webhook signature');
      }

      // 2. Find transaction by Wompi ID
      const wompiTransactionId = command.webhookData.data.transaction.id;
      const transaction = await this.findTransactionByWompiId(wompiTransactionId);
      
      if (!transaction) {
        return Result.fail(`Transaction not found for Wompi ID: ${wompiTransactionId}`);
      }

      // 3. Update transaction status
      const wompiTransaction = command.webhookData.data.transaction;
      const newStatus = TransactionStatus.create(wompiTransaction.status);
      const previousStatus = transaction.status.value;

      transaction.status = newStatus;
      transaction.updateStatus(wompiTransaction.status);

      // 4. Save updated transaction
      const saveResult = await this.transactionRepository.save(transaction);
      if (saveResult.isFailure) {
        return Result.fail(`Failed to save transaction: ${saveResult.error}`);
      }

      const updatedTransaction = saveResult.value;

      this.logger.log(`Transaction ${transaction.id} status updated: ${previousStatus} -> ${newStatus.value}`);

      // 5. Handle post-payment actions for APPROVED transactions
      let deliveryCreated = false;
      let stockUpdated = false;

      if (newStatus.value === 'APPROVED' && previousStatus !== 'APPROVED') {
        // Create delivery
        try {
          const deliveryResult = await this.createDeliveryUseCase.execute({
            transactionId: transaction.id,
            customerId: transaction.customerId,
            productId: transaction.productId,
            address: undefined // Will use customer's default address
          });

          if (deliveryResult.isSuccess) {
            deliveryCreated = true;
            this.logger.log(`Delivery created for transaction: ${transaction.id}`);
          } else {
            this.logger.warn(`Failed to create delivery: ${deliveryResult.error}`);
          }
        } catch (error) {
          this.logger.error(`Error creating delivery: ${error.message}`);
        }

        // Update product stock
        try {
          const stockResult = await this.updateProductStockUseCase.execute({
            productId: transaction.productId,
            quantity: transaction.quantity,
            operation: 'DECREASE'
          });

          if (stockResult.isSuccess) {
            stockUpdated = true;
            this.logger.log(`Stock updated for product: ${transaction.productId}`);
          } else {
            this.logger.warn(`Failed to update stock: ${stockResult.error}`);
          }
        } catch (error) {
          this.logger.error(`Error updating stock: ${error.message}`);
        }
      }

      // 6. Build result
      const result: HandleWebhookResult = {
        transaction: updatedTransaction,
        deliveryCreated,
        stockUpdated,
        status: newStatus
      };

      return Result.ok(result);

    } catch (error) {
      this.logger.error(`Webhook processing failed: ${error.message}`);
      return Result.fail(`Webhook processing failed: ${error.message}`);
    }
  }

  private async findTransactionByWompiId(wompiTransactionId: string): Promise<Transaction | null> {
    try {
      // Try to find by wompiTransactionId field
      const transactions = await this.getAllTransactions();
      
      const foundTransaction = transactions.find(t => 
        t.wompiTransactionId === wompiTransactionId
      );

      return foundTransaction || null;
    } catch (error) {
      this.logger.error(`Error finding transaction by Wompi ID: ${error.message}`);
      return null;
    }
  }

  private async getAllTransactions(): Promise<Transaction[]> {
    // This is a simplified approach - in production you'd want a more efficient query
    // For now, we'll need to implement a findAll method or similar
    // This is a placeholder that you might need to adjust based on your repository
    try {
      // You might need to add a findByWompiId method to your repository
      // For now, return empty array to avoid compilation errors
      return [];
    } catch (error) {
      this.logger.error(`Error getting transactions: ${error.message}`);
      return [];
    }
  }
}
