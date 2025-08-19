import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ProductEntity } from './entities/product.entity';
import { CustomerEntity } from './entities/customer.entity';
import { CustomerAddressEntity } from './entities/customer-address.entity';
import { TransactionEntity } from './entities/transaction.entity';
import { DeliveryEntity } from './entities/delivery.entity';

require('dotenv').config();

export const getTypeOrmConfig = (configService: ConfigService): DataSourceOptions => ({
  type: 'postgres',
  host: configService.get<string>('DB_HOST', 'localhost'),
  port: configService.get<number>('DB_PORT', 5433),
  username: configService.get<string>('DB_USERNAME', 'postgres'),
  password: configService.get<string>('DB_PASSWORD', 'password123'),
  database: configService.get<string>('DB_NAME', 'payment_checkout_dev'),
  entities: [
    ProductEntity,
    CustomerEntity,
    CustomerAddressEntity,
    TransactionEntity,
    DeliveryEntity,
  ],
  migrations: ['dist/infrastructure/database/migrations/*.js'],
  migrationsRun: configService.get<boolean>('DB_RUN_MIGRATIONS', false),
  synchronize: configService.get<boolean>('DB_SYNCHRONIZE', false),
  logging: configService.get<boolean>('DB_LOGGING', false),
  ssl: false, // Deshabilitar SSL para desarrollo
});

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5433'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password123',
  database: process.env.DB_NAME || 'payment_checkout_dev',
  entities: [
    ProductEntity,
    CustomerEntity,
    CustomerAddressEntity,
    TransactionEntity,
    DeliveryEntity,
  ],
  migrations: ['src/infrastructure/database/migrations/*.ts'],
  synchronize: false,
  logging: false,
  ssl: false, // Deshabilitar SSL para desarrollo
});
