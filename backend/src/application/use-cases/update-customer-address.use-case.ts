import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../../domain/repositories/customer.repository';
import { Customer } from '../../domain/entities/customer.entity';
import { Address } from '../../domain/value-objects/address';
import { Result } from '../../shared/utils/result';
import { Railway } from '../../shared/utils/railway';

export interface UpdateCustomerAddressRequest {
  customerId: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
}

export interface UpdateCustomerAddressResponse {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone?: string;
  };
  createdAt?: Date;
}

@Injectable()
export class UpdateCustomerAddressUseCase {
  constructor(
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(request: UpdateCustomerAddressRequest): Promise<Result<UpdateCustomerAddressResponse>> {
    const railway = Railway.of(request)
      .bind(this.validateRequest.bind(this))
      .bind(this.getCustomer.bind(this))
      .bind(this.updateAddress.bind(this))
      .bind(this.saveCustomer.bind(this))
      .map(this.buildResponse.bind(this)) as Railway<UpdateCustomerAddressResponse>;

    return railway.execute();
  }

  private async validateRequest(request: UpdateCustomerAddressRequest): Promise<Result<UpdateCustomerAddressRequest>> {
    if (!request.customerId) {
      return Result.fail('Customer ID is required');
    }
    if (!request.street) {
      return Result.fail('Street is required');
    }
    if (!request.city) {
      return Result.fail('City is required');
    }
    if (!request.state) {
      return Result.fail('State is required');
    }
    if (!request.zipCode) {
      return Result.fail('Zip code is required');
    }
    if (!request.country) {
      return Result.fail('Country is required');
    }
    return Result.ok(request);
  }

  private async getCustomer(request: UpdateCustomerAddressRequest): Promise<Result<any>> {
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

  private async updateAddress(context: any): Promise<Result<any>> {
    const { customer, street, city, state, zipCode, country, phone } = context;

    try {
      const newAddress = Address.create({
        street,
        city,
        state,
        zipCode,
        country,
        phone,
      });

      // Si el customer ya tiene direcciones, actualizar la primera
      // Si no tiene direcciones, agregar la nueva
      if (customer.addresses.length > 0) {
        customer.updateAddress(0, newAddress);
      } else {
        customer.addAddress(newAddress);
      }

      return Result.ok({ ...context, updatedCustomer: customer });
    } catch (error) {
      return Result.fail(`Invalid address data: ${error.message}`);
    }
  }

  private async saveCustomer(context: any): Promise<Result<any>> {
    const saveResult = await this.customerRepository.save(context.updatedCustomer);
    
    if (saveResult.isFailure) {
      return Result.fail(saveResult.error);
    }

    return Result.ok({ ...context, savedCustomer: saveResult.getValue() });
  }

  private buildResponse(context: any): UpdateCustomerAddressResponse {
    const { savedCustomer } = context;
    const primaryAddress = savedCustomer.addresses[0];

    return {
      id: savedCustomer.id,
      fullName: savedCustomer.getFullName(),
      email: savedCustomer.email.value,
      phone: savedCustomer.phone,
      address: {
        street: primaryAddress.street,
        city: primaryAddress.city,
        state: primaryAddress.state,
        zipCode: primaryAddress.zipCode,
        country: primaryAddress.country,
        phone: primaryAddress.phone,
      },
      createdAt: savedCustomer.createdAt,
    };
  }
}