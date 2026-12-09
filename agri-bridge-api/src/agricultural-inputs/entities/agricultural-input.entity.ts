
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

export enum AgriculturalInputCategory {
  SEEDS = 'SEEDS',
  FERTILIZER = 'FERTILIZER',
  PESTICIDE = 'PESTICIDE',
  HERBICIDE = 'HERBICIDE',
  FUNGICIDE = 'FUNGICIDE',
  FARM_EQUIPMENT = 'FARM_EQUIPMENT',
  IRRIGATION_EQUIPMENT = 'IRRIGATION_EQUIPMENT',
  ANIMAL_FEED = 'ANIMAL_FEED',
  OTHER = 'OTHER',
}

export enum AgriculturalInputStatus {
  AVAILABLE = 'AVAILABLE',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  INACTIVE = 'INACTIVE',
}

@Entity('agricultural_inputs')
export class AgriculturalInput {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supplierId' })
  supplier: User;

  @Column({ type: 'uuid' })
  supplierId: string;

  @Column({
    type: 'enum',
    enum: AgriculturalInputCategory,
    enumName: 'agricultural_input_category_enum',
  })
  category: AgriculturalInputCategory;

  @Column({ type: 'varchar', length: 180 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  quantity: string;

  @Column({ type: 'varchar', length: 50 })
  unit: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  pricePerUnit: string;

  @Column({ type: 'varchar', length: 3, default: 'ETB' })
  currency: string;

  @Column({ type: 'varchar', length: 100 })
  region: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  zone: string | null;

  @Column({
    type: 'enum',
    enum: AgriculturalInputStatus,
    enumName: 'agricultural_input_status_enum',
    default: AgriculturalInputStatus.AVAILABLE,
  })
  status: AgriculturalInputStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
