import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 120 }) name: string;
  @Column({ length: 180, unique: true }) email: string;
  @Column({ type: 'varchar', length: 64, select: false }) passwordHash: string;
  @CreateDateColumn() createdAt: Date;
}
