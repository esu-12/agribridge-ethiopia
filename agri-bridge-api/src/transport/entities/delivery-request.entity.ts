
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
import { TransportProvider } from './transport-provider.entity';

export enum DeliveryRequestStatus {
  REQUESTED = 'REQUESTED',
  ACCEPTED = 'ACCEPTED',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

@Entity('delivery_requests')
export class DeliveryRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'requesterId' })
  requester: User;

  @Column({ type: 'uuid' })
  requesterId: string;

  @ManyToOne(() => TransportProvider, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'transportProviderId' })
  transportProvider: TransportProvider | null;

  @Column({ type: 'uuid', nullable: true })
  transportProviderId: string | null;

  @Column({ type: 'varchar', length: 180 })
  cargoDescription: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantityTons: string;

  @Column({ type: 'varchar', length: 100 })
  pickupRegion: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  pickupZone: string | null;

  @Column({ type: 'text', nullable: true })
  pickupAddress: string | null;

  @Column({ type: 'varchar', length: 100 })
  destinationRegion: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  destinationZone: string | null;

  @Column({ type: 'text', nullable: true })
  destinationAddress: string | null;

  @Column({ type: 'timestamptz' })
  requestedPickupAt: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  agreedPrice: string | null;

  @Column({ type: 'varchar', length: 3, default: 'ETB' })
  currency: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({
    type: 'enum',
    enum: DeliveryRequestStatus,
    enumName: 'delivery_request_status_enum',
    default: DeliveryRequestStatus.REQUESTED,
  })
  status: DeliveryRequestStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
