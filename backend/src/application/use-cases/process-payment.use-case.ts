import { Injectable, Logger } from '@nestjs/common';
import { Result } from '../../shared/utils/result';
import { WompiAdapter, ProcessPaymentRequest } from '../../infrastructure/adapters/wompi.adapter';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status';

export interface ProcessPaymentCommand {
  transactionId: string;
  paymentData: {
    amount_in_cents: number;
    currency: string;
    customer_email: string;
    reference?: string;
    card_data: {
      number: string;
      exp_month: string;
      exp_year: string;
      cvc: string;
      card_holder: string;
      installments?: number;
    };
    shipping_address?: any;
    customer_data?: any;
  };
}

export interface ProcessPaymentResult {
  transaction: Transaction;
  wompiTransactionId: string;
  status: TransactionStatus;
  statusMessage: string;
}

@Injectable()
export class ProcessPaymentUseCase {
  private readonly logger = new Logger(ProcessPaymentUseCase.name);

  constructor(
    private readonly wompiAdapter: WompiAdapter,
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(command: ProcessPaymentCommand): Promise<Result<ProcessPaymentResult>> {
    this.logger.debug(`Starting payment process for transaction: ${command.transactionId}`);

    try {
      // 1. Validate command
      const validationResult = this.validateCommand(command);
      if (validationResult.isFailure) {
        return Result.fail(validationResult.error);
      }

      // 2. Get existing transaction
      const transactionResult = await this.transactionRepository.findById(command.transactionId);
      if (transactionResult.isFailure) {
        return Result.fail(`Transaction not found: ${transactionResult.error}`);
      }

      const transaction = transactionResult.value;
      if (!transaction) {
        return Result.fail('Transaction not found');
      }

      // 3. Validate transaction status
      const statusValidation = this.validateTransactionStatus(transaction, command);
      if (statusValidation.isFailure) {
        return Result.fail(statusValidation.error);
      }

      // 4. Get acceptance tokens from Wompi
      const tokensResult = await this.wompiAdapter.getAcceptanceTokens();
      if (tokensResult.isFailure) {
        return Result.fail(`Failed to get acceptance tokens: ${tokensResult.error}`);
      }

      const acceptanceTokens = tokensResult.value.data;

      // 5. Tokenize card
      const tokenResult = await this.wompiAdapter.tokenizeCard({
        number: command.paymentData.card_data.number,
        exp_month: command.paymentData.card_data.exp_month,
        exp_year: command.paymentData.card_data.exp_year,
        cvc: command.paymentData.card_data.cvc,
        card_holder: command.paymentData.card_data.card_holder
      });

      if (tokenResult.isFailure) {
        return Result.fail(`Card tokenization failed: ${tokenResult.error}`);
      }

      const cardToken = tokenResult.value.data.id;

      // 6. Build Wompi payment request
      const reference = command.paymentData.reference || this.wompiAdapter.generateTransactionReference();
      
      const wompiRequest: ProcessPaymentRequest = {
        amount_in_cents: command.paymentData.amount_in_cents,
        currency: command.paymentData.currency,
        customer_email: command.paymentData.customer_email,
        reference: reference,
        payment_method: {
          type: 'CARD',
          token: cardToken,
          installments: command.paymentData.card_data.installments || 1
        },
        acceptance_token: acceptanceTokens.presigned_acceptance.acceptance_token,
        accept_personal_auth: acceptanceTokens.presigned_personal_data_auth.acceptance_token,
        customer_data: command.paymentData.customer_data,
        shipping_address: command.paymentData.shipping_address
      };

      // 7. Process payment with Wompi
      const paymentResult = await this.wompiAdapter.processPayment(wompiRequest);
      if (paymentResult.isFailure) {
        return Result.fail(`Wompi payment failed: ${paymentResult.error}`);
      }

      const wompiResponse = paymentResult.value;
      const wompiData = wompiResponse.data;

      // 8. Update transaction with payment result
      const newStatus = TransactionStatus.create(wompiData.status);
      transaction.status = newStatus;
      transaction.wompiTransactionId = wompiData.id;

      // Update status using the existing method
      transaction.updateStatus(wompiData.status);

      // 9. Save updated transaction
      const saveResult = await this.transactionRepository.save(transaction);
      if (saveResult.isFailure) {
        return Result.fail(`Failed to save transaction: ${saveResult.error}`);
      }

      const updatedTransaction = saveResult.value;

      this.logger.log(`Payment processed successfully: ${transaction.id} -> ${wompiData.status}`);

      // 10. Build final result
      const result: ProcessPaymentResult = {
        transaction: updatedTransaction,
        wompiTransactionId: wompiData.id,
        status: newStatus,
        statusMessage: wompiData.status_message || 'Payment processed successfully'
      };

      return Result.ok(result);

    } catch (error) {
      this.logger.error(`Payment processing failed: ${error.message}`);
      return Result.fail(`Payment processing failed: ${error.message}`);
    }
  }

  private validateCommand(command: ProcessPaymentCommand): Result<void> {
    if (!command.transactionId) {
      return Result.fail('Transaction ID is required');
    }

    if (!command.paymentData) {
      return Result.fail('Payment data is required');
    }

    if (!command.paymentData.card_data) {
      return Result.fail('Card data is required');
    }

    if (command.paymentData.amount_in_cents <= 0) {
      return Result.fail('Amount must be greater than 0');
    }

    if (!command.paymentData.customer_email || !command.paymentData.customer_email.includes('@')) {
      return Result.fail('Valid email is required');
    }

    return Result.ok(undefined);
  }

  private validateTransactionStatus(transaction: Transaction, command: ProcessPaymentCommand): Result<void> {
    // Check if transaction status is PENDING
    const currentStatus = transaction.status.value;

    if (currentStatus !== 'PENDING') {
      return Result.fail(`Cannot process payment for transaction with status: ${currentStatus}`);
    }

    // Validate amount matches (assuming Money has cents property)
    const transactionAmount = transaction.totalAmount.amount;
    const paymentAmount = command.paymentData.amount_in_cents;

    if (transactionAmount !== paymentAmount) {
      return Result.fail(`Payment amount (${paymentAmount}) does not match transaction amount (${transactionAmount})`);
    }

    return Result.ok(undefined);
  }
}
