import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../entities/order.entity';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { CartItem } from '../entities/cart-item.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
@Module({ imports: [TypeOrmModule.forFeature([Order, User, Product, CartItem])], controllers: [OrdersController], providers: [OrdersService] })
export class OrdersModule {}
