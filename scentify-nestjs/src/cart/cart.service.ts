import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from '../entities/cart-item.entity';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class CartService {
  constructor(@InjectRepository(CartItem) private readonly carts: Repository<CartItem>, @InjectRepository(User) private readonly users: Repository<User>, @InjectRepository(Product) private readonly products: Repository<Product>) {}
  async getCart(userId: number) {
    const items = await this.carts.find({ where: { userId }, order: { id: 'ASC' } });
    return Promise.all(items.map(async item => ({ ...item, product: await this.products.findOne({ where: { id: item.productId } }) })));
  }
  async add(userId: number, body: any) {
    const productId = Number(body.productId); const quantity = Number(body.quantity ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1) throw new BadRequestException('Quantity must be a positive integer');
    if (!await this.users.findOne({ where: { id: userId } })) throw new NotFoundException('User not found');
    const product = await this.products.findOne({ where: { id: productId } }); if (!product) throw new NotFoundException('Product not found');
    let item = await this.carts.findOne({ where: { userId, productId } }); const newQty = (item?.quantity || 0) + quantity;
    if (newQty > product.stock) throw new BadRequestException('Requested quantity is not available in stock');
    if (!item) item = this.carts.create({ userId, productId, quantity: newQty }); else item.quantity = newQty;
    return this.carts.save(item);
  }
  async update(userId: number, productId: number, body: any) {
    const item = await this.carts.findOne({ where: { userId, productId } }); if (!item) throw new NotFoundException('Cart item not found');
    const quantity = Number(body.quantity); if (!Number.isInteger(quantity) || quantity < 1) throw new BadRequestException('Quantity must be a positive integer');
    const product = await this.products.findOne({ where: { id: productId } }); if (!product || quantity > product.stock) throw new BadRequestException('Requested quantity is not available in stock');
    item.quantity = quantity; return this.carts.save(item);
  }
  async remove(userId: number, productId: number) {
    const item = await this.carts.findOne({ where: { userId, productId } }); if (!item) throw new NotFoundException('Cart item not found');
    await this.carts.remove(item); return { message: 'Item removed from cart' };
  }
}
