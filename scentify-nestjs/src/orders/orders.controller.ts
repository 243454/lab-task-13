import { Controller, Get, Post, Param, Body, ParseIntPipe } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post() create(@Body() body: any) { return this.ordersService.create(body); }
  @Get() findAll() { return this.ordersService.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.ordersService.findOne(id); }
}
