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

export enum NotificationType {
  GENERAL = 'GENERAL',
  MARKET_PRICE = 'MARKET_PRICE',
  CROP_REPORT = 'CROP_REPORT',
  ORDER = 'ORDER',
  TRANSPORT = 'TRANSPORT',
  SYSTEM = 'SYSTEM',
  COMMUNITY_ANNOUNCEMENT = 'COMMUNITY_ANNOUNCEMENT',
  DISEASE_OUTBREAK = 'DISEASE_OUTBREAK',
  WEATHER_ADVISORY = 'WEATHER_ADVISORY',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
    enumName: 'notification_type_enum',
    default: NotificationType.GENERAL,
  })
  type: NotificationType;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
