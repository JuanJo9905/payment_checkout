import { Injectable } from '@nestjs/common';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { CustomerRepository } from '../../domain/repositories/customer.repository';
import { Result } from '../../shared/utils/result';
import { Railway } from '../../shared/utils/railway';

export interface GetCustomerTransactionsRequest {
  customerId: string;
}

export interface CustomerTransactionResponse {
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
  createdAt?: Date;
  updatedAt?: Date;
}

@Injectable()
export class GetCustomerTransactionsUseCase {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(request: GetCustomerTransactionsRequest): Promise<Result<CustomerTransactionResponse[]>> {
    const railway = Railway.of(request)
      .bind(this.validateRequest.bind(this))
      .bind(this.validateCustomer.bind(this))
      .bind(this.getCustomerTransactions.bind(this))
      .map(this.buildResponse.bind(this)) as Railway<CustomerTransactionResponse[]>;

    return railway.execute();
  }

  private async validateRequest(request: GetCustomerTransactionsRequest): Promise<Result<GetCustomerTransactionsRequest>> {
    if (!request.customerId) {
      return Result.fail('Customer ID is required');
    }
    return Result.ok(request);
  }

  private async validateCustomer(request: GetCustomerTransactionsRequest): Promise<Result<any>> {
    const customerResult = await this.customerRepository.findById(request.customerId);
    
    if (customerResult.isFailure) {
      return Result.fail(customerResult.error);
    }

    const customer = customerResult.getValue();
    if (!customer) {
      return Result.fail('Customer not found');
    }

    return Result.ok({ ...request, customer });
  }

  private async getCustomerTransactions(context: any): Promise<Result<any>> {
    const transactionsResult = await this.transactionRepository.findByCustomerId(context.customerId);
    
    if (transactionsResult.isFailure) {
      return Result.fail(transactionsResult.error);
    }

    const transactions = transactionsResult.getValue();
    return Result.ok({ ...context, transactions });
  }

  private buildResponse(context: any): CustomerTransactionResponse[] {
    const { transactions } = context;

    return transactions.map(transaction => ({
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
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    }));
  }
}