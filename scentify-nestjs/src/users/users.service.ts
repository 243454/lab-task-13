import { Injectable, BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import * as crypto from 'crypto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}
  async signup(body: any) {
    const name = String(body.name || '').trim(); const email = String(body.email || '').trim().toLowerCase(); const password = String(body.password || '');
    if (!name || !email || !password) throw new BadRequestException('Name, email and password are required');
    if (password.length < 6) throw new BadRequestException('Password must contain at least 6 characters');
    if (await this.users.findOne({ where: { email } })) throw new ConflictException('Email already registered');
    const user = this.users.create({ name, email, passwordHash: crypto.createHash('sha256').update(password).digest('hex') });
    try { const saved = await this.users.save(user); return { id: saved.id, name: saved.name, email: saved.email, message: 'Signup successful' }; }
    catch (e) { if (e.code === '23505') throw new ConflictException('Email already registered'); throw e; }
  }
  async login(body: any) {
    const email = String(body.email || '').trim().toLowerCase();
    const hash = crypto.createHash('sha256').update(String(body.password || '')).digest('hex');
    const user = await this.users.createQueryBuilder('user').addSelect('user.passwordHash').where('user.email = :email', { email }).getOne();
    if (!user || user.passwordHash !== hash) throw new UnauthorizedException('Invalid email or password');
    return { id: user.id, name: user.name, email: user.email, message: 'Login successful' };
  }
}
