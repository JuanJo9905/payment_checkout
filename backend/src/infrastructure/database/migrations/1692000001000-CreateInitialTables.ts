import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialTables1692000001000 implements MigrationInterface {
  name = 'CreateInitialTables1692000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create products table
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" character varying(255) NOT NULL,
        "description" text NOT NULL,
        "price" decimal(10,2) NOT NULL,
        "stock" integer NOT NULL DEFAULT 0,
        "imageUrl" character varying(500),
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_products" PRIMARY KEY ("id")
      )
    `);

    // Create customers table
    await queryRunner.query(`
      CREATE TABLE "customers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" character varying(255) NOT NULL,
        "firstName" character varying(100) NOT NULL,
        "lastName" character varying(100) NOT NULL,
        "phone" character varying(20),
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_customers" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_customers_email" UNIQUE ("email")
      )
    `);

    // Create customer_addresses table
    await queryRunner.query(`
      CREATE TABLE "customer_addresses" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "customerId" uuid NOT NULL,
        "street" character varying(255) NOT NULL,
        "city" character varying(100) NOT NULL,
        "state" character varying(100) NOT NULL,
        "zipCode" character varying(20) NOT NULL,
        "country" character varying(100) NOT NULL DEFAULT 'Colombia',
        "phone" character varying(20),
        CONSTRAINT "PK_customer_addresses" PRIMARY KEY ("id"),
        CONSTRAINT "FK_customer_addresses_customerId" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE
      )
    `);

    // Create transactions table
    await queryRunner.query(`
      CREATE TYPE "transaction_status_enum" AS ENUM('PENDING', 'APPROVED', 'DECLINED', 'ERROR', 'VOIDED');
      
      CREATE TABLE "transactions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "customerId" uuid NOT NULL,
        "productId" uuid NOT NULL,
        "quantity" integer NOT NULL DEFAULT 1,
        "amount" decimal(10,2) NOT NULL,
        "baseFee" decimal(10,2) NOT NULL DEFAULT 0,
        "deliveryFee" decimal(10,2) NOT NULL DEFAULT 0,
        "totalAmount" decimal(10,2) NOT NULL,
        "status" "transaction_status_enum" NOT NULL DEFAULT 'PENDING',
        "wompiTransactionId" character varying(255),
        "paymentData" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_transactions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_transactions_customerId" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_transactions_productId" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT
      )
    `);

    // Create deliveries table
    await queryRunner.query(`
      CREATE TYPE "delivery_status_enum" AS ENUM('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED');
      
      CREATE TABLE "deliveries" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "transactionId" uuid NOT NULL,
        "customerId" uuid NOT NULL,
        "addressId" uuid NOT NULL,
        "status" "delivery_status_enum" NOT NULL DEFAULT 'PENDING',
        "trackingNumber" character varying(100),
        "estimatedDeliveryDate" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_deliveries" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_deliveries_transactionId" UNIQUE ("transactionId"),
        CONSTRAINT "FK_deliveries_transactionId" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_deliveries_customerId" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_deliveries_addressId" FOREIGN KEY ("addressId") REFERENCES "customer_addresses"("id") ON DELETE RESTRICT
      )
    `);

    // Create indexes
    await queryRunner.query(`CREATE INDEX "IDX_transactions_customerId" ON "transactions" ("customerId")`);
    await queryRunner.query(`CREATE INDEX "IDX_transactions_productId" ON "transactions" ("productId")`);
    await queryRunner.query(`CREATE INDEX "IDX_transactions_status" ON "transactions" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_deliveries_transactionId" ON "deliveries" ("transactionId")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_deliveries_transactionId"`);
    await queryRunner.query(`DROP INDEX "IDX_transactions_status"`);
    await queryRunner.query(`DROP INDEX "IDX_transactions_productId"`);
    await queryRunner.query(`DROP INDEX "IDX_transactions_customerId"`);
    await queryRunner.query(`DROP TABLE "deliveries"`);
    await queryRunner.query(`DROP TYPE "delivery_status_enum"`);
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TYPE "transaction_status_enum"`);
    await queryRunner.query(`DROP TABLE "customer_addresses"`);
    await queryRunner.query(`DROP TABLE "customers"`);
    await queryRunner.query(`DROP TABLE "products"`);
  }
}
