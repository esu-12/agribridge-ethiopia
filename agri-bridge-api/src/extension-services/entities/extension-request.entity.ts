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

export enum ExtensionRequestStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  ANSWERED = 'ANSWERED',
  CLOSED = 'CLOSED',
}

export enum ExtensionRequestCategory {
  CROP_PRODUCTION = 'CROP_PRODUCTION',
  LIVESTOCK = 'LIVESTOCK',
  SOIL_MANAGEMENT = 'SOIL_MANAGEMENT',
  IRRIGATION = 'IRRIGATION',
  PEST_CONTROL = 'PEST_CONTROL',
  DISEASE_MANAGEMENT = 'DISEASE_MANAGEMENT',
  AGRICULTURAL_INPUTS = 'AGRICULTURAL_INPUTS',
  OTHER = 'OTHER',
}

@Entity('extension_requests')
export class ExtensionRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'farmerId' })
  farmer: User;

  @Column({ type: 'uuid' })
  farmerId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'expertId' })
  expert: User | null;

  @Column({ type: 'uuid', nullable: true })
  expertId: string | null;

  @Column({
    type: 'enum',
    enum: ExtensionRequestCategory,
    enumName: 'extension_request_category_enum',
  })
  category: ExtensionRequestCategory;

  @Column({ type: 'varchar', length: 180 })
  subject: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  region: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  zone: string | null;

  @Column({
    type: 'enum',
    enum: ExtensionRequestStatus,
    enumName: 'extension_request_status_enum',
    default: ExtensionRequestStatus.SUBMITTED,
  })
  status: ExtensionRequestStatus;

  @Column({ type: 'text', nullable: true })
  expertResponse: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  answeredAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
