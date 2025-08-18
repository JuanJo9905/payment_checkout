import { Delivery } from '../entities/delivery.entity';
import { Result } from '../../shared/utils/result';

export abstract class DeliveryRepository {
  abstract findById(id: string): Promise<Result<Delivery | null>>;
  abstract findByTransactionId(transactionId: string): Promise<Result<Delivery | null>>;
  abstract save(delivery: Delivery): Promise<Result<Delivery>>;
}
