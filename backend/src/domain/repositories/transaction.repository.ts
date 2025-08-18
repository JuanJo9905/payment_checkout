import { Transaction } from '../entities/transaction.entity';
import { Result } from '../../shared/utils/result';

export abstract class TransactionRepository {
  abstract findById(id: string): Promise<Result<Transaction | null>>;
  abstract findByCustomerId(customerId: string): Promise<Result<Transaction[]>>;
  abstract save(transaction: Transaction): Promise<Result<Transaction>>;
}
