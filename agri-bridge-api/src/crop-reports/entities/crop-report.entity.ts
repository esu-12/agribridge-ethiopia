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

export enum CropReportType {
  DISEASE = 'DISEASE',
  PEST = 'PEST',
  OTHER = 'OTHER',
}

export enum CropReportSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum CropReportStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

@Entity('crop_reports')
export class CropReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'farmerId' })
  farmer: User;

  @Column({ type: 'uuid' })
  farmerId: string;

  @Column({ type: 'varchar', length: 100 })
  cropName: string;

  @Column({
    type: 'enum',
    enum: CropReportType,
    enumName: 'crop_report_type_enum',
  })
  type: CropReportType;

  @Column({ type: 'varchar', length: 150 })
  suspectedIssue: string;

  @Column({ type: 'text' })
  symptoms: string;

  @Column({
    type: 'enum',
    enum: CropReportSeverity,
    enumName: 'crop_report_severity_enum',
    default: CropReportSeverity.MEDIUM,
  })
  severity: CropReportSeverity;

  @Column({ type: 'varchar', length: 100 })
  region: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  zone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  woreda: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: string | null;

  @Column({
    type: 'enum',
    enum: CropReportStatus,
    enumName: 'crop_report_status_enum',
    default: CropReportStatus.SUBMITTED,
  })
  status: CropReportStatus;

  @Column({ type: 'text', nullable: true })
  expertRecommendation: string | null;

  @Column({ type: 'uuid', nullable: true })
  reviewedById: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
