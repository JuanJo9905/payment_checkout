import { Injectable } from '@nestjs/common';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { CustomerRepository } from '../../domain/repositories/customer.repository';
import { Transaction } from '../../domain/entities/transaction.entity';
import { Money } from '../../domain/value-objects/money';
import { TransactionStatus } from '../../domain/value-objects/transaction-status';
import { Result } from '../../shared/utils/result';
import { Railway } from '../../shared/utils/railway';

export interface CreateTransactionRequest {
  customerId: string;
  productId: string;
  quantity: number;
}

export interface CreateTransactionResponse {
  id: string;
  customerId: string;
  productId: string;
  quantity: number;
  amount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  status: string;
  createdAt: Date;
}

@Injectable()
export class CreateTransactionUseCase {
  private readonly BASE_FEE = 5000; // COP
  private readonly DELIVERY_FEE = 8000; // COP

  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly productRepository: ProductRepository,
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(request: CreateTransactionRequest): Promise<Result<CreateTransactionResponse>> {
    const railway = Railway.of(request)
      .bind(this.validateRequest.bind(this))
      .bind(this.validateCustomer.bind(this))
      .bind(this.validateProduct.bind(this))
      .bind(this.calculateAmounts.bind(this))
      .bind(this.createTransaction.bind(this))
      .bind(this.saveTransaction.bind(this))
      .map(this.buildResponse.bind(this)) as Railway<CreateTransactionResponse>;
    
    return railway.execute();
  }

  private async validateRequest(request: CreateTransactionRequest): Promise<Result<CreateTransactionRequest>> {
    if (!request.customerId) {
      return Result.fail('Customer ID is required');
    }
    if (!request.productId) {
      return Result.fail('Product ID is required');
    }
    if (!request.quantity || request.quantity <= 0) {
      return Result.fail('Quantity must be greater than 0');
    }
    return Result.ok(request);
  }

  private async validateCustomer(request: CreateTransactionRequest): Promise<Result<any>> {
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

  private async validateProduct(context: any): Promise<Result<any>> {
    const productResult = await this.productRepository.findById(context.productId);
    if (productResult.isFailure) {
      return Result.fail(productResult.error);
    }
    
    const product = productResult.getValue();
    if (!product) {
      return Result.fail('Product not found');
    }

    if (product.stock < context.quantity) {
      return Result.fail('Insufficient stock');
    }

    return Result.ok({ ...context, product });
  }

  private async calculateAmounts(context: any): Promise<Result<any>> {
    const { product, quantity } = context;
    
    const amount = Money.create(product.price * quantity, 'COP');
    const baseFee = Money.create(this.BASE_FEE, 'COP');
    const deliveryFee = Money.create(this.DELIVERY_FEE, 'COP');
    const totalAmount = amount.add(baseFee).add(deliveryFee);

    return Result.ok({
      ...context,
      amount,
      baseFee,
      deliveryFee,
      totalAmount,
    });
  }

  private async createTransaction(context: any): Promise<Result<any>> {
    const { customerId, productId, quantity, amount, baseFee, deliveryFee, totalAmount } = context;
    
    const transaction = Transaction.create({
      customerId,
      productId,
      quantity,
      amount,
      baseFee,
      deliveryFee,
      totalAmount,
      status: TransactionStatus.create('PENDING'),
    });

    return Result.ok({ ...context, transaction });
  }

  private async saveTransaction(context: any): Promise<Result<any>> {
    const saveResult = await this.transactionRepository.save(context.transaction);
    if (saveResult.isFailure) {
      return Result.fail(saveResult.error);
    }

    return Result.ok({ ...context, savedTransaction: saveResult.getValue() });
  }

  private buildResponse(context: any): CreateTransactionResponse {
    const { savedTransaction } = context;
    
    return {
      id: savedTransaction.id,
      customerId: savedTransaction.customerId,
      productId: savedTransaction.productId,
      quantity: savedTransaction.quantity,
      amount: savedTransaction.amount.amount,
      baseFee: savedTransaction.baseFee.amount,
      deliveryFee: savedTransaction.deliveryFee.amount,
      totalAmount: savedTransaction.totalAmount.amount,
      status: savedTransaction.status.value,
      createdAt: savedTransaction.createdAt || new Date(),
    };
  }
}
