import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../users/entities/user.entity';

export enum ProfessionalApplicationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

const professionalRoles = [
  UserRole.COOPERATIVE,
  UserRole.AGRICULTURAL_EXPERT,
  UserRole.EXTENSION_WORKER,
  UserRole.TRANSPORT_PROVIDER,
];

@Entity('professional_applications')
@Index(['email', 'status'])
@Index(
  'IDX_professional_applications_pending_email',
  ['email'],
  { unique: true, where: '"status" = \'PENDING\'' },
)
export class ProfessionalApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  fullName: string;

  @Column({ length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  passwordHash: string | null;

  @Column({
    type: 'enum',
    enum: professionalRoles,
    enumName: 'professional_application_role_enum',
  })
  requestedRole: UserRole;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  organizationName: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  registrationNumber: string | null;

  @Column({ length: 100 })
  region: string;

  @Column({ type: 'text' })
  details: string;

  @Column({
    type: 'enum',
    enum: ProfessionalApplicationStatus,
    enumName: 'professional_application_status_enum',
    default: ProfessionalApplicationStatus.PENDING,
  })
  status: ProfessionalApplicationStatus;

  @Column({ type: 'text', nullable: true })
  reviewNotes: string | null;

  @Column({ type: 'uuid', nullable: true })
  reviewedById: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
