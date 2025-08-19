import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionEntity, TransactionStatus as EntityStatus } from '../database/entities/transaction.entity';
import { Result } from '../../shared/utils/result';
import { TransactionStatus } from '../../domain/value-objects/transaction-status';
import { Money } from '../../domain/value-objects/money';

@Injectable()
export class TypeormTransactionRepository implements TransactionRepository {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly transactionRepository: Repository<TransactionEntity>,
  ) {}

  async findById(id: string): Promise<Result<Transaction | null>> {
    try {
      const transactionEntity = await this.transactionRepository.findOne({
        where: { id },
        relations: ['customer', 'product'],
      });
      
      if (!transactionEntity) {
        return Result.ok(null);
      }

      const transaction = this.toDomain(transactionEntity);
      return Result.ok(transaction);
    } catch (error) {
      return Result.fail(`Failed to find transaction: ${error.message}`);
    }
  }

  async findByTransactionNumber(wompiTransactionId: string): Promise<Result<Transaction | null>> {
    try {
      const transactionEntity = await this.transactionRepository.findOne({
        where: { wompiTransactionId },
        relations: ['customer', 'product'],
      });
      
      if (!transactionEntity) {
        return Result.ok(null);
      }

      const transaction = this.toDomain(transactionEntity);
      return Result.ok(transaction);
    } catch (error) {
      return Result.fail(`Failed to find transaction by number: ${error.message}`);
    }
  }

  async findByCustomerId(customerId: string): Promise<Result<Transaction[]>> {
    try {
      const transactionEntities = await this.transactionRepository.find({
        where: { customerId },
        relations: ['customer', 'product'],
        order: { createdAt: 'DESC' },
      });
      
      const transactions = transactionEntities.map(entity => this.toDomain(entity));
      return Result.ok(transactions);
    } catch (error) {
      return Result.fail(`Failed to find transactions by customer: ${error.message}`);
    }
  }

  async findAll(): Promise<Result<Transaction[]>> {
    try {
      const transactionEntities = await this.transactionRepository.find({
        relations: ['customer', 'product'],
        order: { createdAt: 'DESC' },
      });
      
      const transactions = transactionEntities.map(entity => this.toDomain(entity));
      return Result.ok(transactions);
    } catch (error) {
      return Result.fail(`Failed to find all transactions: ${error.message}`);
    }
  }

  async save(transaction: Transaction): Promise<Result<Transaction>> {
    try {
      const transactionEntity = this.toEntity(transaction);
      const savedEntity = await this.transactionRepository.save(transactionEntity);
      const savedTransaction = this.toDomain(savedEntity);
      return Result.ok(savedTransaction);
    } catch (error) {
      return Result.fail(`Failed to save transaction: ${error.message}`);
    }
  }

  private toDomain(entity: TransactionEntity): Transaction {
    return Transaction.create({
      id: entity.id,
      customerId: entity.customerId,
      productId: entity.productId,
      quantity: entity.quantity,
      amount: Money.create(Number(entity.amount), 'COP'),
      baseFee: Money.create(Number(entity.baseFee), 'COP'),
      deliveryFee: Money.create(Number(entity.deliveryFee), 'COP'),
      totalAmount: Money.create(Number(entity.totalAmount), 'COP'),
      status: TransactionStatus.create(entity.status as any),
      wompiTransactionId: entity.wompiTransactionId || undefined,
      paymentData: entity.paymentData ? JSON.parse(entity.paymentData) : undefined,
    });
  }

  private toEntity(transaction: Transaction): TransactionEntity {
    const entity = new TransactionEntity();
    entity.id = transaction.id;
    entity.customerId = transaction.customerId;
    entity.productId = transaction.productId;
    entity.quantity = transaction.quantity;
    entity.amount = transaction.amount.amount;
    entity.baseFee = transaction.baseFee.amount;
    entity.deliveryFee = transaction.deliveryFee.amount;
    entity.totalAmount = transaction.totalAmount.amount;
    entity.status = transaction.status.value as EntityStatus;
    entity.wompiTransactionId = transaction.wompiTransactionId || null;
    entity.paymentData = transaction.paymentData ? JSON.stringify(transaction.paymentData) : null;
    
    // Agregar wompiTransactionId
    if (transaction.wompiTransactionId) {
      entity.wompiTransactionId = transaction.wompiTransactionId;
    }
    
    return entity;
  }
}