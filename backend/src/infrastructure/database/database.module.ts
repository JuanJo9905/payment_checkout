import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

//IMPORTAR TODAS LAS ENTIDADES QUE EXISTEN
import { ProductEntity } from './entities/product.entity';
import { CustomerEntity } from './entities/customer.entity';
import { CustomerAddressEntity } from './entities/customer-address.entity';
import { TransactionEntity } from './entities/transaction.entity';
import { DeliveryEntity } from './entities/delivery.entity'; // ✅ ESTA FALTABA

@Module({
  imports: [
    // TypeORM Root Module
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        console.log('🔗 Connecting to DB:', {
          host: configService.get('DB_HOST', 'localhost'),
          port: configService.get('DB_PORT', 5433),
          database: configService.get('DB_NAME', 'payment_checkout_dev'),
          username: configService.get('DB_USERNAME', 'postgres'),
        });
        
        return {
          type: 'postgres',
          host: configService.get('DB_HOST', 'localhost'),
          port: parseInt(configService.get('DB_PORT', '5433')),
          username: configService.get('DB_USERNAME', 'postgres'),
          password: configService.get('DB_PASSWORD', 'password123'),
          database: configService.get('DB_NAME', 'payment_checkout_dev'),
          entities: [
            ProductEntity,
            CustomerEntity,
            CustomerAddressEntity,
            TransactionEntity,
            DeliveryEntity,
          ],
          synchronize: configService.get('DB_SYNCHRONIZE', 'false') === 'true',
          logging: configService.get('DB_LOGGING', 'false') === 'true',
          ssl: false,
          extra: {
            ssl: false,
          },
          connectTimeoutMS: 10000,
          maxQueryExecutionTime: 1000,
        };
      },
      inject: [ConfigService],
    }),

    // TODAS LAS ENTIDADES
    TypeOrmModule.forFeature([
      ProductEntity,
      CustomerEntity,
      CustomerAddressEntity,
      TransactionEntity,
      DeliveryEntity,
    ]),
  ],
  exports: [
    TypeOrmModule,
  ],
})
export class DatabaseModule {}