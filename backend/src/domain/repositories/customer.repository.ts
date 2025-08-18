import { Customer } from '../entities/customer.entity';
import { Result } from '../../shared/utils/result';

export abstract class CustomerRepository {
  abstract findById(id: string): Promise<Result<Customer | null>>;
  abstract findByEmail(email: string): Promise<Result<Customer | null>>;
  abstract save(customer: Customer): Promise<Result<Customer>>;
}
