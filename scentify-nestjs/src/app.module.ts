import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL || undefined,
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT || 5432),
      username: process.env.PGUSER || 'scentify_user',
      password: process.env.PGPASSWORD || 'scentify_pass',
      database: process.env.PGDATABASE || 'scentify_db',
      autoLoadEntities: true,
      synchronize: true, // convenient for this student project; use migrations in production
    }),
    ProductsModule, UsersModule, CartModule, OrdersModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
