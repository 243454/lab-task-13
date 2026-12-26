import { Controller, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('signup') signup(@Body() body: any) { return this.usersService.signup(body); }
  @Post('login') login(@Body() body: any) { return this.usersService.login(body); }
}
