import { ConflictException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { verify } from 'argon2';

import { ProfessionalApplicationsService } from './professional-applications.service';
import {
  ProfessionalApplication,
  ProfessionalApplicationStatus,
} from './entities/professional-application.entity';
import { User, UserRole } from '../users/entities/user.entity';

describe('ProfessionalApplicationsService', () => {
  let service: ProfessionalApplicationsService;

  let applicationsRepository: jest.Mocked<Partial<Repository<ProfessionalApplication>>>;
  let usersRepository: jest.Mocked<Partial<Repository<User>>>;
  let dataSource: jest.Mocked<Partial<DataSource>>;

  let transactionApplicationsRepository: any;
  let transactionUsersRepository: any;
  let queryBuilder: any;
  let pendingApplication: any;

  const applicantPassword = 'SecurePassword@2026';
  const applicationId = '93c266cf-0000-4000-8000-000000000010';
  const reviewerId = '93c266cf-0000-4000-8000-000000000011';

  const createDto = {
    fullName: '  Test Cooperative  ',
    email: '  COOPERATIVE.TEST@EXAMPLE.COM  ',
    password: applicantPassword,
    requestedRole: UserRole.COOPERATIVE,
    phone: ' +251911234567 ',
    organizationName: '  Test Agricultural Cooperative  ',
    registrationNumber: ' COOP-2026-001 ',
    region: '  Oromia  ',
    details:
      'We are an agricultural cooperative seeking access to the AgriBridge platform.',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    applicationsRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
    };

    usersRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    pendingApplication = {
      id: applicationId,
      fullName: 'Test Cooperative',
      email: 'cooperative.test@example.com',
      passwordHash: 'application-password-hash',
      requestedRole: UserRole.COOPERATIVE,
      phone: '+251911234567',
      organizationName: 'Test Agricultural Cooperative',
      registrationNumber: 'COOP-2026-001',
      region: 'Oromia',
      details: createDto.details,
      status: ProfessionalApplicationStatus.PENDING,
      reviewNotes: null,
      reviewedById: null,
      reviewedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    queryBuilder = {
      setLock: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
    };

    transactionApplicationsRepository = {
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
      save: jest.fn(async (application) => application),
    };

    transactionUsersRepository = {
      findOne: jest.fn(),
      create: jest.fn((user) => user),
      save: jest.fn(async (user) => user),
    };

    const manager = {
      getRepository: jest.fn((entity) => {
        if (entity === ProfessionalApplication) {
          return transactionApplicationsRepository;
        }
        if (entity === User) {
          return transactionUsersRepository;
        }
        throw new Error('Unexpected repository requested');
      }),
    };

    dataSource = {
      transaction: jest.fn(async (callback: any) => callback(manager)),
    };

    service = new ProfessionalApplicationsService(
      applicationsRepository as Repository<ProfessionalApplication>,
      usersRepository as Repository<User>,
      dataSource as DataSource,
    );
  });

  describe('submit', () => {
    it('should create a pending application, normalize fields, and hash the password', async () => {
      (usersRepository.findOne as jest.Mock).mockResolvedValue(null);
      (applicationsRepository.findOne as jest.Mock).mockResolvedValue(null);

      (applicationsRepository.create as jest.Mock).mockImplementation(
        (data) => ({ id: applicationId, ...data }),
      );
      (applicationsRepository.save as jest.Mock).mockImplementation(
        async (application) => application,
      );

      const result = await service.submit(createDto);

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'cooperative.test@example.com' },
      });

      expect(applicationsRepository.findOne).toHaveBeenCalledWith({
        where: {
          email: 'cooperative.test@example.com',
          status: ProfessionalApplicationStatus.PENDING,
        },
      });

      const savedApplication = (applicationsRepository.create as jest.Mock)
        .mock.calls[0][0];

      expect(savedApplication).toEqual(
        expect.objectContaining({
          fullName: 'Test Cooperative',
          email: 'cooperative.test@example.com',
          requestedRole: UserRole.COOPERATIVE,
          phone: '+251911234567',
          organizationName: 'Test Agricultural Cooperative',
          registrationNumber: 'COOP-2026-001',
          region: 'Oromia',
          status: ProfessionalApplicationStatus.PENDING,
        }),
      );

      expect(await verify(savedApplication.passwordHash, applicantPassword))
        .toBe(true);

      expect(result).toEqual(
        expect.objectContaining({
          id: applicationId,
          email: 'cooperative.test@example.com',
          status: ProfessionalApplicationStatus.PENDING,
        }),
      );
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should reject an application when an account already exists', async () => {
      (usersRepository.findOne as jest.Mock).mockResolvedValue({
        id: 'existing-user',
      });

      await expect(service.submit(createDto)).rejects.toThrow(
        ConflictException,
      );

      expect(applicationsRepository.create).not.toHaveBeenCalled();
      expect(applicationsRepository.save).not.toHaveBeenCalled();
    });

    it('should reject a second pending application for the same email', async () => {
      (usersRepository.findOne as jest.Mock).mockResolvedValue(null);
      (applicationsRepository.findOne as jest.Mock).mockResolvedValue({
        id: applicationId,
        status: ProfessionalApplicationStatus.PENDING,
      });

      await expect(service.submit(createDto)).rejects.toThrow(
        ConflictException,
      );

      expect(applicationsRepository.create).not.toHaveBeenCalled();
      expect(applicationsRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('review', () => {
    it('should approve an application and create an active user with the requested role', async () => {
      queryBuilder.getOne.mockResolvedValue({ ...pendingApplication });
      transactionUsersRepository.findOne.mockResolvedValue(null);

      const result = await service.review(applicationId, reviewerId, {
        status: ProfessionalApplicationStatus.APPROVED,
        reviewNotes: '  Documents verified.  ',
      });

      expect(queryBuilder.setLock).toHaveBeenCalledWith('pessimistic_write');
      expect(queryBuilder.addSelect).toHaveBeenCalledWith(
        'application.passwordHash',
      );

      expect(transactionUsersRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: 'Test Cooperative',
          email: 'cooperative.test@example.com',
          passwordHash: 'application-password-hash',
          roles: [UserRole.COOPERATIVE],
          isActive: true,
        }),
      );
      expect(transactionUsersRepository.save).toHaveBeenCalledTimes(1);

      expect(transactionApplicationsRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: ProfessionalApplicationStatus.APPROVED,
          reviewNotes: 'Documents verified.',
          reviewedById: reviewerId,
          passwordHash: null,
        }),
      );

      expect(result).toEqual(
        expect.objectContaining({
          id: applicationId,
          status: ProfessionalApplicationStatus.APPROVED,
          reviewedById: reviewerId,
        }),
      );
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should reject an application without creating a user account', async () => {
      queryBuilder.getOne.mockResolvedValue({ ...pendingApplication });

      const result = await service.review(applicationId, reviewerId, {
        status: ProfessionalApplicationStatus.REJECTED,
        reviewNotes: 'Insufficient supporting information.',
      });

      expect(transactionUsersRepository.create).not.toHaveBeenCalled();
      expect(transactionUsersRepository.save).not.toHaveBeenCalled();

      expect(transactionApplicationsRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: ProfessionalApplicationStatus.REJECTED,
          reviewedById: reviewerId,
          passwordHash: null,
        }),
      );

      expect(result.status).toBe(ProfessionalApplicationStatus.REJECTED);
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should prevent an application from being reviewed more than once', async () => {
      queryBuilder.getOne.mockResolvedValue({
        ...pendingApplication,
        status: ProfessionalApplicationStatus.APPROVED,
      });

      await expect(
        service.review(applicationId, reviewerId, {
          status: ProfessionalApplicationStatus.REJECTED,
        }),
      ).rejects.toThrow(ConflictException);

      expect(transactionUsersRepository.save).not.toHaveBeenCalled();
      expect(transactionApplicationsRepository.save).not.toHaveBeenCalled();
    });

    it('should return not found when the application does not exist', async () => {
      queryBuilder.getOne.mockResolvedValue(null);

      await expect(
        service.review(applicationId, reviewerId, {
          status: ProfessionalApplicationStatus.APPROVED,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
