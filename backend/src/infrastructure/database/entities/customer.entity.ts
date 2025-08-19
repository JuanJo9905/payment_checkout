import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { CustomerAddressEntity } from './customer-address.entity';
import { TransactionEntity } from './transaction.entity';

@Entity('customers')
export class CustomerEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => CustomerAddressEntity, address => address.customer, { cascade: true })
  addresses: CustomerAddressEntity[];

  @OneToMany(() => TransactionEntity, transaction => transaction.customer)
  transactions: TransactionEntity[];
}
