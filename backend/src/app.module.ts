// src/app.module.ts - COMPLETO CON TODOS LOS PROVIDERS
import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Infrastructure
import { DatabaseModule } from './infrastructure/database/database.module';

// Controllers
import { ProductController } from './interfaces/http/controllers/product.controller';
import { CustomerController } from './interfaces/http/controllers/customer.controller';
import { TransactionController } from './interfaces/http/controllers/transaction.controller';

// Use Cases EXISTENTES
import { GetProductsUseCase } from './application/use-cases/get-products.use-case';
import { CreateTransactionUseCase } from './application/use-cases/create-transaction.use-case';
import { CreateCustomerUseCase } from './application/use-cases/create-customer.use-case';
import { GetCustomerUseCase } from './application/use-cases/get-customer.use-case';

// Use Cases NUEVOS
import { GetTransactionUseCase } from './application/use-cases/get-transaction.use-case';
import { GetCustomerTransactionsUseCase } from './application/use-cases/get-customer-transactions.use-case';
import { UpdateCustomerAddressUseCase } from './application/use-cases/update-customer-address.use-case';

// Repository Interfaces
import { ProductRepository } from './domain/repositories/product.repository';
import { TransactionRepository } from './domain/repositories/transaction.repository';
import { CustomerRepository } from './domain/repositories/customer.repository';

// Repository Implementations
import { TypeormProductRepository } from './infrastructure/repositories/typeorm-product.repository';
import { TypeormTransactionRepository } from './infrastructure/repositories/typeorm-transaction.repository';
import { TypeormCustomerRepository } from './infrastructure/repositories/typeorm-customer.repository';

// Middleware y Guards
import { ApiKeyGuard } from './shared/guards/api-key.guard';
import { LoggerMiddleware } from './shared/middleware/logger.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
  ],
  controllers: [
    ProductController,
    CustomerController,
    TransactionController,
  ],
  providers: [
    // Use Cases EXISTENTES
    GetProductsUseCase,
    CreateTransactionUseCase,
    CreateCustomerUseCase,
    GetCustomerUseCase,

    // Use Cases NUEVOS
    GetTransactionUseCase,
    GetCustomerTransactionsUseCase,
    UpdateCustomerAddressUseCase, - Este faltaba

    // Repository Providers
    {
      provide: ProductRepository,
      useClass: TypeormProductRepository,
    },
    {
      provide: TransactionRepository,
      useClass: TypeormTransactionRepository,
    },
    {
      provide: CustomerRepository,
      useClass: TypeormCustomerRepository,
    },

    // Guards
    ApiKeyGuard,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('*');
  }
}