import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './infrastructure/database/database.module';
import { ProductEntity } from './infrastructure/database/entities/product.entity';
import { CustomerEntity } from './infrastructure/database/entities/customer.entity';
import { CustomerAddressEntity } from './infrastructure/database/entities/customer-address.entity';
import { TransactionEntity } from './infrastructure/database/entities/transaction.entity';
import { DeliveryEntity } from './infrastructure/database/entities/delivery.entity';
import { TypeOrmProductRepository } from './infrastructure/repositories/product.repository';
import { TypeOrmCustomerRepository } from './infrastructure/repositories/customer.repository';
import { TypeOrmTransactionRepository } from './infrastructure/repositories/transaction.repository';
import { TypeOrmDeliveryRepository } from './infrastructure/repositories/delivery.repository';
import { ProductRepository } from './domain/repositories/product.repository';
import { CustomerRepository } from './domain/repositories/customer.repository';
import { TransactionRepository } from './domain/repositories/transaction.repository';
import { DeliveryRepository } from './domain/repositories/delivery.repository';
import { GetProductsUseCase } from './application/use-cases/get-products.use-case';
import { CreateTransactionUseCase } from './application/use-cases/create-transaction.use-case';
import { ProductController } from './interfaces/http/controllers/product.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 10,
    }]),
    DatabaseModule,
    TypeOrmModule.forFeature([
      ProductEntity,
      CustomerEntity,
      CustomerAddressEntity,
      TransactionEntity,
      DeliveryEntity,
    ]),
  ],
  controllers: [
    ProductController,
  ],
  providers: [
    // Repository implementations
    {
      provide: ProductRepository,
      useClass: TypeOrmProductRepository,
    },
    {
      provide: CustomerRepository,
      useClass: TypeOrmCustomerRepository,
    },
    {
      provide: TransactionRepository,
      useClass: TypeOrmTransactionRepository,
    },
    {
      provide: DeliveryRepository,
      useClass: TypeOrmDeliveryRepository,
    },
    // Use cases
    GetProductsUseCase,
    CreateTransactionUseCase,
  ],
})
export class AppModule {}
