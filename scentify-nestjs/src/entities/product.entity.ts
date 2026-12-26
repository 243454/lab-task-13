import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

const numberTransformer = {
  to: (value: number) => value,
  from: (value: string | number) => Number(value),
};

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 150 }) name: string;
  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: numberTransformer }) price: number;
  @Column({ type: 'text', default: '' }) description: string;
  @Column({ type: 'integer', default: 0 }) stock: number;
}
