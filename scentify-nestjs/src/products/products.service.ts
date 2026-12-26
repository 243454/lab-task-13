import { Injectable, BadRequestException, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(@InjectRepository(Product) private readonly products: Repository<Product>) {}

  // Add starter perfumes only on the first run; existing DB products are preserved.
  async onModuleInit() {
    if (await this.products.count() === 0) {
      await this.products.save([
        this.products.create({ name: 'S1 By Qamar', price: 49.99, description: 'Elegant and long-lasting fragrance.', stock: 20 }),
        this.products.create({ name: 'S2 By Qamar', price: 59.99, description: 'Fresh fragrance for everyday use.', stock: 20 }),
        this.products.create({ name: 'S3 By Qamar', price: 39.99, description: 'A sophisticated modern scent.', stock: 20 }),
        this.products.create({ name: 'S4 By Qamar', price: 69.99, description: 'A bold and luxurious fragrance.', stock: 20 }),
      ]);
    }
  }

  findAll() { return this.products.find({ order: { id: 'ASC' } }); }
  async findOne(id: number) {
    const product = await this.products.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
  async create(body: any) {
    const name = String(body.name || '').trim();
    const price = Number(body.price); const stock = Number(body.stock ?? 0);
    if (!name || !Number.isFinite(price) || price < 0) throw new BadRequestException('A product name and valid non-negative price are required');
    if (!Number.isInteger(stock) || stock < 0) throw new BadRequestException('Stock must be zero or a positive whole number');
    return this.products.save(this.products.create({ name, price, description: String(body.description || ''), stock }));
  }
  async update(id: number, body: any) {
    const product = await this.findOne(id);
    if (body.name !== undefined) { const name = String(body.name).trim(); if (!name) throw new BadRequestException('Name cannot be empty'); product.name = name; }
    if (body.price !== undefined) { const price = Number(body.price); if (!Number.isFinite(price) || price < 0) throw new BadRequestException('Invalid price'); product.price = price; }
    if (body.description !== undefined) product.description = String(body.description);
    if (body.stock !== undefined) { const stock = Number(body.stock); if (!Number.isInteger(stock) || stock < 0) throw new BadRequestException('Stock must be a non-negative whole number'); product.stock = stock; }
    return this.products.save(product);
  }
  async remove(id: number) { const product = await this.findOne(id); await this.products.remove(product); return { message: 'Product deleted', product }; }
}
