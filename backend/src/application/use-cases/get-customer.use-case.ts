import { Injectable, Logger } from '@nestjs/common';
import { Result } from '../../shared/utils/result';
import { Customer } from '../../domain/entities/customer.entity';
import { CustomerRepository } from '../../domain/repositories/customer.repository';

interface GetCustomerRequest {
  id: string;
}

@Injectable()
export class GetCustomerUseCase {
  private readonly logger = new Logger(GetCustomerUseCase.name);

  constructor(
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(request: GetCustomerRequest): Promise<Result<Customer>> {
    try {
      const result = await this.customerRepository.findById(request.id);
      
      if (result.isFailure) {
        return Result.fail(`Error finding customer: ${result.error}`);
      }

      // ✅ CORREGIDO: Verificar si el customer existe usando getValue()
      const customer = result.getValue();
      if (!customer) {
        return Result.fail(`Customer not found: ${request.id}`);
      }

      return Result.ok(customer);

    } catch (error) {
      this.logger.error(`Error getting customer: ${error.message}`, error.stack);
      return Result.fail(`Failed to get customer: ${error.message}`);
    }
  }
}