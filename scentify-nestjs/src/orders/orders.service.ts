import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from '../entities/order.entity';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { CartItem } from '../entities/cart-item.entity';

@Injectable()
export class OrdersService {
  constructor(@InjectRepository(Order) private readonly orders: Repository<Order>, @InjectRepository(User) private readonly users: Repository<User>, @InjectRepository(Product) private readonly products: Repository<Product>, @InjectRepository(CartItem) private readonly carts: Repository<CartItem>, private readonly dataSource: DataSource) {}
  async create(body: any) {
    const userId = Number(body.userId); const address = String(body.address || '').trim(); const phone = String(body.phone || '').trim();
    if (!userId || !address || !phone) throw new BadRequestException('User ID, address and phone are required');
    return this.dataSource.transaction(async manager => {
      const userRepo = manager.getRepository(User), productRepo = manager.getRepository(Product), cartRepo = manager.getRepository(CartItem), orderRepo = manager.getRepository(Order);
      const user = await userRepo.findOne({ where: { id: userId } }); if (!user) throw new NotFoundException('User not found');
      const cartItems = await cartRepo.find({ where: { userId } }); if (!cartItems.length) throw new BadRequestException('Cart is empty');
      const orderItems = [];
      for (const cartItem of cartItems) {
        const product = await productRepo.findOne({ where: { id: cartItem.productId }, lock: { mode: 'pessimistic_write' } });
        if (!product) throw new BadRequestException('A product in this cart is no longer available');
        if (cartItem.quantity > product.stock) throw new BadRequestException(`Not enough stock for ${product.name}`);
        orderItems.push({ productId: product.id, name: product.name, price: Number(product.price), quantity: cartItem.quantity });
        product.stock -= cartItem.quantity; await productRepo.save(product);
      }
      const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const order = orderRepo.create({ userId, customerName: user.name, address, phone, items: orderItems, total: Number(total.toFixed(2)), status: 'Placed' });
      const savedOrder = await orderRepo.save(order); await cartRepo.delete({ userId });
      return { message: 'Order placed successfully', order: savedOrder };
    });
  }
  findAll() { return this.orders.find({ order: { id: 'DESC' } }); }
  async findOne(id: number) { const order = await this.orders.findOne({ where: { id } }); if (!order) throw new NotFoundException('Order not found'); return order; }
}
