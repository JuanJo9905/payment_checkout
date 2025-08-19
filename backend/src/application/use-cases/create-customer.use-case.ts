import { Injectable, Logger } from '@nestjs/common';
import { Result } from '../../shared/utils/result';
import { Customer } from '../../domain/entities/customer.entity';
import { CustomerRepository } from '../../domain/repositories/customer.repository';
import { Email } from '../../domain/value-objects/email';

interface CreateCustomerRequest {
  fullName: string;
  email: string;
  phone: string;
  documentType?: string;
  documentNumber?: string;
}

@Injectable()
export class CreateCustomerUseCase {
  private readonly logger = new Logger(CreateCustomerUseCase.name);

  constructor(
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(request: CreateCustomerRequest): Promise<Result<Customer>> {
    try {
      // 1. Validate email format
      const email = Email.create(request.email);

      // 2. Check if customer already exists
      const existingCustomerResult = await this.customerRepository.findByEmail(request.email);
      
      if (existingCustomerResult.isFailure) {
        return Result.fail(`Error checking existing customer: ${existingCustomerResult.error}`);
      }

      // ✅ CORREGIDO: Verificar si el customer existe usando getValue()
      const existingCustomer = existingCustomerResult.getValue();
      if (existingCustomer) {
        return Result.fail(`Customer with email ${request.email} already exists`);
      }

      // 3. Dividir fullName en firstName y lastName
      const nameParts = request.fullName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      // 4. Create customer
      const customer = Customer.create({
        email: email,
        firstName: firstName,
        lastName: lastName,
        phone: request.phone,
        addresses: [],
      });

      // 5. Save customer
      const saveResult = await this.customerRepository.save(customer);
      
      if (saveResult.isFailure) {
        return Result.fail(`Failed to save customer: ${saveResult.error}`);
      }

      this.logger.log(`Customer created successfully: ${customer.id}`);
      return Result.ok(saveResult.getValue());

    } catch (error) {
      this.logger.error(`Error creating customer: ${error.message}`, error.stack);
      return Result.fail(`Failed to create customer: ${error.message}`);
    }
  }
}