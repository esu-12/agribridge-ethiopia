
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum UserRole {
  FARMER = 'FARMER',
  BUYER = 'BUYER',
  COOPERATIVE = 'COOPERATIVE',
  AGRICULTURAL_EXPERT = 'AGRICULTURAL_EXPERT',
  EXTENSION_WORKER = 'EXTENSION_WORKER',
  TRANSPORT_PROVIDER = 'TRANSPORT_PROVIDER',
  REGIONAL_ADMIN = 'REGIONAL_ADMIN',
  NATIONAL_ADMIN = 'NATIONAL_ADMIN',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  fullName: string;

  @Index({ unique: true })
  @Column({ length: 255 })
  email: string;

  @Column({ select: false })
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    enumName: 'user_role_enum',
    array: true,
    default: [UserRole.FARMER],
  })
  roles: UserRole[];

  @Column({ default: true })
  isActive: boolean;

@Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    select: false,
    })
    refreshTokenHash: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
