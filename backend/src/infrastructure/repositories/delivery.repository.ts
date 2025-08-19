import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryRepository } from '../../domain/repositories/delivery.repository';
import { Delivery } from '../../domain/entities/delivery.entity';
import { DeliveryEntity, DeliveryStatus as EntityStatus } from '../database/entities/delivery.entity';
import { Result } from '../../shared/utils/result';

@Injectable()
export class TypeOrmDeliveryRepository implements DeliveryRepository {
  constructor(
    @InjectRepository(DeliveryEntity)
    private readonly deliveryRepository: Repository<DeliveryEntity>,
  ) {}

  async findById(id: string): Promise<Result<Delivery | null>> {
    try {
      const deliveryEntity = await this.deliveryRepository.findOne({
        where: { id },
        relations: ['transaction', 'customer', 'address'],
      });
      
      if (!deliveryEntity) {
        return Result.ok(null);
      }

      const delivery = this.toDomain(deliveryEntity);
      return Result.ok(delivery);
    } catch (error) {
      return Result.fail(`Failed to find delivery: ${error.message}`);
    }
  }

  async findByTransactionId(transactionId: string): Promise<Result<Delivery | null>> {
    try {
      const deliveryEntity = await this.deliveryRepository.findOne({
        where: { transactionId },
        relations: ['transaction', 'customer', 'address'],
      });
      
      if (!deliveryEntity) {
        return Result.ok(null);
      }

      const delivery = this.toDomain(deliveryEntity);
      return Result.ok(delivery);
    } catch (error) {
      return Result.fail(`Failed to find delivery by transaction: ${error.message}`);
    }
  }

  async save(delivery: Delivery): Promise<Result<Delivery>> {
    try {
      const deliveryEntity = this.toEntity(delivery);
      const savedEntity = await this.deliveryRepository.save(deliveryEntity);
      const savedDelivery = this.toDomain(savedEntity);
      return Result.ok(savedDelivery);
    } catch (error) {
      return Result.fail(`Failed to save delivery: ${error.message}`);
    }
  }

  private toDomain(entity: DeliveryEntity): Delivery {
    return Delivery.create({
      id: entity.id,
      transactionId: entity.transactionId,
      customerId: entity.customerId,
      addressId: entity.addressId,
      status: entity.status as any,
      trackingNumber: entity.trackingNumber || undefined,
      estimatedDeliveryDate: entity.estimatedDeliveryDate || undefined,
    });
  }

  private toEntity(delivery: Delivery): DeliveryEntity {
    const entity = new DeliveryEntity();
    entity.id = delivery.id;
    entity.transactionId = delivery.transactionId;
    entity.customerId = delivery.customerId;
    entity.addressId = delivery.addressId;
    entity.status = delivery.status as EntityStatus;
    entity.trackingNumber = delivery.trackingNumber || null;
    entity.estimatedDeliveryDate = delivery.estimatedDeliveryDate || null;
    return entity;
  }
}
