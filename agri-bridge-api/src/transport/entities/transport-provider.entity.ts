
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

export enum VehicleType {
  TRUCK = 'TRUCK',
  ISUZU = 'ISUZU',
  TRACTOR = 'TRACTOR',
  PICKUP = 'PICKUP',
  REFRIGERATED_TRUCK = 'REFRIGERATED_TRUCK',
  OTHER = 'OTHER',
}

@Entity('transport_providers')
export class TransportProvider {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid', unique: true })
  userId: string;

  @Column({
    type: 'enum',
    enum: VehicleType,
    enumName: 'transport_vehicle_type_enum',
  })
  vehicleType: VehicleType;

  @Column({ type: 'varchar', length: 100, unique: true })
  vehicleRegistration: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  capacityTons: string;

  @Column({ type: 'text', array: true, default: '{}' })
  serviceRegions: string[];

  @Column({ type: 'boolean', default: true })
  isAvailable: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
