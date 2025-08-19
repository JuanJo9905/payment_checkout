import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerRepository } from '../../domain/repositories/customer.repository';
import { Customer } from '../../domain/entities/customer.entity';
import { CustomerEntity } from '../database/entities/customer.entity';
import { CustomerAddressEntity } from '../database/entities/customer-address.entity';
import { Result } from '../../shared/utils/result';
import { Email } from '../../domain/value-objects/email';
import { Address } from '../../domain/value-objects/address';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,
    @InjectRepository(CustomerAddressEntity)
    private readonly addressRepository: Repository<CustomerAddressEntity>,
  ) {}

  async findById(id: string): Promise<Result<Customer | null>> {
    try {
      const customerEntity = await this.customerRepository.findOne({
        where: { id },
        relations: ['addresses'],
      });
      
      if (!customerEntity) {
        return Result.ok(null);
      }

      const customer = this.toDomain(customerEntity);
      return Result.ok(customer);
    } catch (error) {
      return Result.fail(`Failed to find customer: ${error.message}`);
    }
  }

  async findByEmail(email: string): Promise<Result<Customer | null>> {
    try {
      const customerEntity = await this.customerRepository.findOne({
        where: { email },
        relations: ['addresses'],
      });
      
      if (!customerEntity) {
        return Result.ok(null);
      }

      const customer = this.toDomain(customerEntity);
      return Result.ok(customer);
    } catch (error) {
      return Result.fail(`Failed to find customer by email: ${error.message}`);
    }
  }

  async save(customer: Customer): Promise<Result<Customer>> {
    try {
      const customerEntity = this.toEntity(customer);
      const savedEntity = await this.customerRepository.save(customerEntity);
      
      if (customer.addresses && customer.addresses.length > 0) {
        const addressEntities = customer.addresses.map(address => {
          const addressEntity = new CustomerAddressEntity();
          addressEntity.customerId = savedEntity.id;
          addressEntity.street = address.street;
          addressEntity.city = address.city;
          addressEntity.state = address.state;
          addressEntity.zipCode = address.zipCode;
          addressEntity.country = address.country;
          addressEntity.phone = address.phone || null;
          return addressEntity;
        });
        
        await this.addressRepository.save(addressEntities);
      }

      const savedCustomer = this.toDomain(savedEntity);
      return Result.ok(savedCustomer);
    } catch (error) {
      return Result.fail(`Failed to save customer: ${error.message}`);
    }
  }

  private toDomain(entity: CustomerEntity): Customer {
    const addresses = entity.addresses?.map(addressEntity => 
      Address.create({
        street: addressEntity.street,
        city: addressEntity.city,
        state: addressEntity.state,
        zipCode: addressEntity.zipCode,
        country: addressEntity.country,
        phone: addressEntity.phone || undefined,
      })
    ) || [];

    return Customer.create({
      id: entity.id,
      email: Email.create(entity.email),
      firstName: entity.firstName,
      lastName: entity.lastName,
      phone: entity.phone || undefined,
      addresses,
    });
  }

  private toEntity(customer: Customer): CustomerEntity {
    const entity = new CustomerEntity();
    entity.id = customer.id;
    entity.email = customer.email.value;
    entity.firstName = customer.firstName;
    entity.lastName = customer.lastName;
    entity.phone = customer.phone || null;
    return entity;
  }
}
