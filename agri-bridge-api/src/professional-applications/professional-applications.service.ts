import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'argon2';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { CreateProfessionalApplicationDto } from './dto/create-professional-application.dto';
import { ReviewProfessionalApplicationDto } from './dto/review-professional-application.dto';
import {
  ProfessionalApplication,
  ProfessionalApplicationStatus,
} from './entities/professional-application.entity';

const allowedRoles = [
  UserRole.COOPERATIVE,
  UserRole.AGRICULTURAL_EXPERT,
  UserRole.EXTENSION_WORKER,
  UserRole.TRANSPORT_PROVIDER,
];

@Injectable()
export class ProfessionalApplicationsService {
  constructor(
    @InjectRepository(ProfessionalApplication)
    private readonly applicationsRepository: Repository<ProfessionalApplication>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async submit(dto: CreateProfessionalApplicationDto) {
    const email = dto.email.trim().toLowerCase();

    if (!allowedRoles.includes(dto.requestedRole)) {
      throw new ConflictException('This professional role cannot be requested.');
    }

    if (await this.usersRepository.findOne({ where: { email } })) {
      throw new ConflictException('An account with this email already exists.');
    }

    const pending = await this.applicationsRepository.findOne({
      where: { email, status: ProfessionalApplicationStatus.PENDING },
    });
    if (pending) {
      throw new ConflictException(
        'A pending application already exists for this email.',
      );
    }

    const application = this.applicationsRepository.create({
      fullName: dto.fullName.trim(),
      email,
      passwordHash: await hash(dto.password),
      requestedRole: dto.requestedRole,
      phone: dto.phone?.trim() ?? null,
      organizationName: dto.organizationName?.trim() ?? null,
      registrationNumber: dto.registrationNumber?.trim() ?? null,
      region: dto.region.trim(),
      details: dto.details.trim(),
      status: ProfessionalApplicationStatus.PENDING,
    });

    try {
      const saved = await this.applicationsRepository.save(application);
      return this.toSafeApplication(saved);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23505'
      ) {
        throw new ConflictException(
          'A pending application already exists for this email.',
        );
      }
      throw error;
    }
  }

  findAll(status?: ProfessionalApplicationStatus) {
    return this.applicationsRepository.find({
      where: status ? { status } : {},
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string) {
    const application = await this.applicationsRepository.findOne({
      where: { id },
    });
    if (!application) {
      throw new NotFoundException('Professional application not found.');
    }
    return application;
  }

  async review(
    id: string,
    reviewerId: string,
    dto: ReviewProfessionalApplicationDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const applications = manager.getRepository(ProfessionalApplication);
      const users = manager.getRepository(User);

      const application = await applications
        .createQueryBuilder('application')
        .setLock('pessimistic_write')
        .addSelect('application.passwordHash')
        .where('application.id = :id', { id })
        .getOne();
      if (!application) {
        throw new NotFoundException('Professional application not found.');
      }
      if (application.status !== ProfessionalApplicationStatus.PENDING) {
        throw new ConflictException('Only pending applications can be reviewed.');
      }

      if (dto.status === ProfessionalApplicationStatus.APPROVED) {
        if (!application.passwordHash) {
          throw new ConflictException(
            'This application has no usable password. Ask the applicant to apply again.',
          );
        }
        if (await users.findOne({ where: { email: application.email } })) {
          throw new ConflictException(
            'An account with this email already exists.',
          );
        }

        const user = users.create({
          fullName: application.fullName,
          email: application.email,
          passwordHash: application.passwordHash,
          roles: [application.requestedRole],
          isActive: true,
        });
        await users.save(user);
      }

      application.status = dto.status;
      application.reviewNotes = dto.reviewNotes?.trim() ?? null;
      application.reviewedById = reviewerId;
      application.reviewedAt = new Date();
      // The hash is no longer needed once a decision has been made.
      application.passwordHash = null;

      const saved = await applications.save(application);
      return this.toSafeApplication(saved);
    });
  }

  private toSafeApplication(application: ProfessionalApplication) {
    const { passwordHash: _passwordHash, ...safeApplication } = application;
    return safeApplication;
  }
}
