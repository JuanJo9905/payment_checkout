import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  HttpStatus,
  HttpCode,
  NotFoundException,
  BadRequestException,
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
  CreateTransactionDto,
  TransactionResponseDto,
} from '../dtos/transaction.dto';
import { CreateTransactionUseCase } from '../../../application/use-cases/create-transaction.use-case';
import { GetTransactionUseCase } from '../../../application/use-cases/get-transaction.use-case';
import { GetCustomerTransactionsUseCase } from '../../../application/use-cases/get-customer-transactions.use-case';

@ApiTags('transactions')
@Controller('transactions')
@ApiHeader({
  name: 'X-API-Key',
  description: 'API Key for authentication',
  required: true,
})
export class TransactionController {
  private readonly logger = new Logger(TransactionController.name);

  constructor(
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly getTransactionUseCase: GetTransactionUseCase,
    private readonly getCustomerTransactionsUseCase: GetCustomerTransactionsUseCase,
  ) {}

  @Post()
  @RequireApiKey()
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiResponse({
    status: 201,
    description: 'Transaction created successfully',
    type: TransactionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Product or customer not found' })
  async createTransaction(
    @Body() createTransactionDto: CreateTransactionDto,
  ): Promise<TransactionResponseDto> {
    this.logger.log(`Creating transaction for product ${createTransactionDto.productId}`);

    const result = await this.createTransactionUseCase.execute(createTransactionDto);

    if (result.isFailure) {
      this.logger.error(`Failed to create transaction: ${result.error}`);
      
      if (result.error.includes('not found')) {
        throw new NotFoundException(result.error);
      }
      throw new BadRequestException(result.error);
    }

    const transaction = result.getValue();
    
    return {
      id: transaction.id,
      customerId: transaction.customerId,
      productId: transaction.productId,
      quantity: transaction.quantity,
      amount: transaction.amount,
      baseFee: transaction.baseFee,
      deliveryFee: transaction.deliveryFee,
      totalAmount: transaction.totalAmount,
      status: transaction.status,
      wompiTransactionId: undefined,
      createdAt: transaction.createdAt,
      updatedAt: undefined,
    };
  }

  @Get(':id')
  @RequireApiKey()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Get transaction by ID' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiResponse({
    status: 200,
    description: 'Transaction found',
    type: TransactionResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransaction(@Param('id') id: string): Promise<TransactionResponseDto> {
    this.logger.log(`Getting transaction ${id}`);

    const result = await this.getTransactionUseCase.execute({ id });

    if (result.isFailure) {
      this.logger.error(`Failed to get transaction: ${result.error}`);
      throw new NotFoundException(result.error);
    }

    const transaction = result.getValue();

    // ✅ CORREGIDO: GetTransactionResponse SÍ tiene estas propiedades
    return {
      id: transaction.id,
      customerId: transaction.customerId,
      productId: transaction.productId,
      quantity: transaction.quantity,
      amount: transaction.amount,
      baseFee: transaction.baseFee,
      deliveryFee: transaction.deliveryFee,
      totalAmount: transaction.totalAmount,
      status: transaction.status,
      wompiTransactionId: transaction.wompiTransactionId,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    };
  }

  @Get('customer/:customerId')
  @RequireApiKey()
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Get customer transaction history' })
  @ApiParam({ name: 'customerId', description: 'Customer ID' })
  @ApiResponse({
    status: 200,
    description: 'Customer transactions retrieved',
    type: [TransactionResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async getCustomerTransactions(
    @Param('customerId') customerId: string,
  ): Promise<TransactionResponseDto[]> {
    this.logger.log(`Getting transactions for customer ${customerId}`);

    const result = await this.getCustomerTransactionsUseCase.execute({ customerId });

    if (result.isFailure) {
      this.logger.error(`Failed to get customer transactions: ${result.error}`);
      throw new NotFoundException(result.error);
    }

    const transactions = result.getValue();

    return transactions.map(transaction => ({
      id: transaction.id,
      customerId: transaction.customerId,
      productId: transaction.productId,
      quantity: transaction.quantity,
      amount: transaction.amount,
      baseFee: transaction.baseFee,
      deliveryFee: transaction.deliveryFee,
      totalAmount: transaction.totalAmount,
      status: transaction.status,
      wompiTransactionId: transaction.wompiTransactionId,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    }));
  }
}