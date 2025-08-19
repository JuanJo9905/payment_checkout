import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  UseGuards,
  HttpStatus,
  HttpCode,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiHeader,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '../../../shared/guards/api-key.guard';
import { RequireApiKey } from '../../../shared/decorators/api-key.decorator';
import {
  CreateCustomerDto,
  UpdateAddressDto,
  CustomerResponseDto,
} from '../dtos/customer.dto';
import { CreateCustomerUseCase } from '../../../application/use-cases/create-customer.use-case';
import { GetCustomerUseCase } from '../../../application/use-cases/get-customer.use-case';
import { UpdateCustomerAddressUseCase } from '../../../application/use-cases/update-customer-address.use-case';

@ApiTags('customers')
@Controller('customers')
@ApiHeader({
  name: 'X-API-Key',
  description: 'API Key for authentication',
  required: true,
})
export class CustomerController {
  private readonly logger = new Logger(CustomerController.name);

  constructor(
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly getCustomerUseCase: GetCustomerUseCase,
    private readonly updateCustomerAddressUseCase: UpdateCustomerAddressUseCase,
  ) {}

  @Post()
  @RequireApiKey()
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiResponse({
    status: 201,
    description: 'Customer created successfully',
    type: CustomerResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Customer with email already exists' })
  async createCustomer(
    @Body() createCustomerDto: CreateCustomerDto,
  ): Promise<CustomerResponseDto> {
    this.logger.log(`Creating customer with email ${createCustomerDto.email}`);

    const result = await this.createCustomerUseCase.execute(createCustomerDto);

    if (result.isFailure) {
      this.logger.error(`Failed to create customer: ${result.error}`);
      
      if (result.error.includes('already exists')) {
        throw new ConflictException(result.error);
      }
      throw new BadRequestException(result.error);
    }

    const customer = result.getValue();

    return {
      id: customer.id,
      fullName: customer.getFullName(),
      email: customer.email.value,
      phone: customer.phone,
      documentType: undefined,
      documentNumber: undefined,
      address: customer.addresses && customer.addresses.length > 0 ? {
        street: customer.addresses[0].street,
        city: customer.addresses[0].city,
        department: customer.addresses[0].state,
        postalCode: customer.addresses[0].zipCode,
        details: customer.addresses[0].country,
      } : undefined,
      createdAt: customer.createdAt,
    };
  }

  @Get(':id')
  @RequireApiKey()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Get customer by ID' })
  @ApiParam({ name: 'id', description: 'Customer ID' })
  @ApiResponse({
    status: 200,
    description: 'Customer found',
    type: CustomerResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async getCustomer(@Param('id') id: string): Promise<CustomerResponseDto> {
    this.logger.log(`Getting customer ${id}`);

    const result = await this.getCustomerUseCase.execute({ id });

    if (result.isFailure) {
      this.logger.error(`Failed to get customer: ${result.error}`);
      throw new NotFoundException(result.error);
    }

    const customer = result.getValue();

    return {
      id: customer.id,
      fullName: customer.getFullName(),
      email: customer.email.value,
      phone: customer.phone,
      documentType: undefined,
      documentNumber: undefined,
      address: customer.addresses && customer.addresses.length > 0 ? {
        street: customer.addresses[0].street,
        city: customer.addresses[0].city,
        department: customer.addresses[0].state,
        postalCode: customer.addresses[0].zipCode,
        details: customer.addresses[0].country,
      } : undefined,
      createdAt: customer.createdAt,
    };
  }

  @Put(':id/address')
  @RequireApiKey()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Update customer address' })
  @ApiParam({ name: 'id', description: 'Customer ID' })
  @ApiResponse({
    status: 200,
    description: 'Customer address updated successfully',
    type: CustomerResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async updateCustomerAddress(
    @Param('id') customerId: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ): Promise<CustomerResponseDto> {
    this.logger.log(`Updating address for customer ${customerId}`);

    const result = await this.updateCustomerAddressUseCase.execute({
      customerId,
      street: updateAddressDto.street,
      city: updateAddressDto.city,
      state: updateAddressDto.department, // Mapear department -> state
      zipCode: updateAddressDto.postalCode, // Mapear postalCode -> zipCode
      country: 'Colombia', // Default country
      phone: undefined, // Optional phone for address
    });

    if (result.isFailure) {
      this.logger.error(`Failed to update customer address: ${result.error}`);
      
      if (result.error.includes('not found')) {
        throw new NotFoundException(result.error);
      }
      throw new BadRequestException(result.error);
    }

    const response = result.getValue();

    return {
      id: response.id,
      fullName: response.fullName,
      email: response.email,
      phone: response.phone,
      documentType: undefined,
      documentNumber: undefined,
      address: {
        street: response.address.street,
        city: response.address.city,
        department: response.address.state,
        postalCode: response.address.zipCode,
        details: response.address.country,
      },
      createdAt: response.createdAt,
    };
  }
}