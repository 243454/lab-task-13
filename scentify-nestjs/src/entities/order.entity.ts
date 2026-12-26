import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

const numberTransformer = { to: (value: number) => value, from: (value: string | number) => Number(value) };

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn() id: number;
  @Column() userId: number;
  @Column({ length: 120 }) customerName: string;
  @Column({ type: 'text' }) address: string;
  @Column({ length: 40 }) phone: string;
  @Column({ type: 'jsonb' }) items: Array<{ productId: number; name: string; price: number; quantity: number }>;
  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: numberTransformer }) total: number;
  @Column({ length: 30, default: 'Placed' }) status: string;
  @CreateDateColumn() createdAt: Date;
}
