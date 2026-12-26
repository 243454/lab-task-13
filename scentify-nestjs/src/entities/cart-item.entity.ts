import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity('cart_items')
@Unique(['userId', 'productId'])
export class CartItem {
  @PrimaryGeneratedColumn() id: number;
  @Column() userId: number;
  @Column() productId: number;
  @Column({ type: 'integer', default: 1 }) quantity: number;
}
