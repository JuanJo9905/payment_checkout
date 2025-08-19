import { Injectable } from '@nestjs/common';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { Result } from '../../shared/utils/result';
import { Railway } from '../../shared/utils/railway';

export interface GetTransactionRequest {
  id: string;
}

export interface GetTransactionResponse {
  id: string;
  customerId: string;
  productId: string;
  quantity: number;
  amount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  status: string;
  wompiTransactionId?: string;
  paymentData?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

@Injectable()
export class GetTransactionUseCase {
  constructor(
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(request: GetTransactionRequest): Promise<Result<GetTransactionResponse>> {
    const railway = Railway.of(request)
      .bind(this.validateRequest.bind(this))
      .bind(this.getTransaction.bind(this))
      .map(this.buildResponse.bind(this)) as Railway<GetTransactionResponse>;

    return railway.execute();
  }

  private async validateRequest(request: GetTransactionRequest): Promise<Result<GetTransactionRequest>> {
    if (!request.id) {
      return Result.fail('Transaction ID is required');
    }
    return Result.ok(request);
  }

  private async getTransaction(request: GetTransactionRequest): Promise<Result<any>> {
    const transactionResult = await this.transactionRepository.findById(request.id);
    
    if (transactionResult.isFailure) {
      return Result.fail(transactionResult.error);
    }

    const transaction = transactionResult.getValue();
    if (!transaction) {
      return Result.fail('Transaction not found');
    }

    return Result.ok({ transaction });
  }

  private buildResponse(context: any): GetTransactionResponse {
    const { transaction } = context;

    return {
      id: transaction.id,
      customerId: transaction.customerId,
      productId: transaction.productId,
      quantity: transaction.quantity,
      amount: transaction.amount.amount,
      baseFee: transaction.baseFee.amount,
      deliveryFee: transaction.deliveryFee.amount,
      totalAmount: transaction.totalAmount.amount,
      status: transaction.status.value,
      wompiTransactionId: transaction.wompiTransactionId,
      paymentData: transaction.paymentData,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    };
  }
}