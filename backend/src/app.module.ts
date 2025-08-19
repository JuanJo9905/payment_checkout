// src/app.module.ts - COMPLETO CON TODOS LOS PROVIDERS
import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';

// Infrastructure
import { DatabaseModule } from './infrastructure/database/database.module';

// Controllers
import { ProductController } from './interfaces/http/controllers/product.controller';
import { CustomerController } from './interfaces/http/controllers/customer.controller';
import { TransactionController } from './interfaces/http/controllers/transaction.controller';
import { WebhookController } from './interfaces/http/controllers/webhook.controller';

// Use Cases EXISTENTES
import { GetProductsUseCase } from './application/use-cases/get-products.use-case';
import { CreateTransactionUseCase } from './application/use-cases/create-transaction.use-case';
import { CreateCustomerUseCase } from './application/use-cases/create-customer.use-case';
import { GetCustomerUseCase } from './application/use-cases/get-customer.use-case';

// Use Cases NUEVOS
import { GetTransactionUseCase } from './application/use-cases/get-transaction.use-case';
import { GetCustomerTransactionsUseCase } from './application/use-cases/get-customer-transactions.use-case';
import { UpdateCustomerAddressUseCase } from './application/use-cases/update-customer-address.use-case';
// Use Cases WOMPI
import { ProcessPaymentUseCase } from './application/use-cases/process-payment.use-case';
import { HandleWompiWebhookUseCase } from './application/use-cases/handle-wompi-webhook.use-case';
import { CreateDeliveryUseCase } from './application/use-cases/create-delivery.use-case';
import { UpdateProductStockUseCase } from './application/use-cases/update-product-stock.use-case';
// Wompi Adapter
import { WompiAdapter } from './infrastructure/adapters/wompi.adapter';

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
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 5,
    }),
  ],
  controllers: [
    ProductController,
    CustomerController,
    TransactionController,
    WebhookController,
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
    UpdateCustomerAddressUseCase,
    // Use Cases WOMPI
    ProcessPaymentUseCase,
    HandleWompiWebhookUseCase,
    CreateDeliveryUseCase,
    UpdateProductStockUseCase,
    // Wompi Adapter
    WompiAdapter,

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