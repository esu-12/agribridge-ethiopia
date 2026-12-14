
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';

import { AuthModule } from '../src/auth/auth.module';
import { User, UserRole } from '../src/users/entities/user.entity';
import { UsersService } from '../src/users/users.service';

describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let storedUser: User | null;

  const accessSecret =
    'test-access-secret-with-at-least-thirty-two-characters';

  const refreshSecret =
    'test-refresh-secret-with-at-least-thirty-two-characters';

  const usersService = {
    findById: jest.fn(async (id: string) => {
      return storedUser?.id === id ? storedUser : null;
    }),

    findByEmail: jest.fn(async (email: string) => {
      return storedUser?.email === email ? storedUser : null;
    }),

    create: jest.fn(async (data: Partial<User>) => {
      const user = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        fullName: data.fullName!,
        email: data.email!,
        passwordHash: data.passwordHash!,
        roles: [UserRole.FARMER],
        isActive: true,
        refreshTokenHash: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      storedUser = user;
      return user;
    }),

    findByEmailForAuth: jest.fn(async (email: string) => {
      return storedUser?.email === email ? storedUser : null;
    }),

    updateRefreshTokenHash: jest.fn(
      async (id: string, hash: string | null) => {
        if (storedUser?.id === id) {
          storedUser.refreshTokenHash = hash;
        }
      },
    ),

    findByIdForRefresh: jest.fn(async (id: string) => {
      return storedUser?.id === id ? storedUser : null;
    }),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            isGlobal: true,
            ignoreEnvFile: true,
            load: [
              () => ({
                JWT_ACCESS_SECRET: accessSecret,
                JWT_REFRESH_SECRET: refreshSecret,
                JWT_ACCESS_EXPIRES_IN: '15m',
                JWT_REFRESH_EXPIRES_IN: '7d',
              }),
            ],
          }),
          AuthModule,
        ],
      })
        .overrideProvider(UsersService)
        .useValue(usersService)
        .overrideProvider(getRepositoryToken(User))
        .useValue({})
        .compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api/v1');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  beforeEach(() => {
    storedUser = null;
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a farmer account', async () => {
      const response = await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Abebe Kebede',
          email: 'ABEBE@example.com',
          password: 'SecurePassword123!',
        })
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: '550e8400-e29b-41d4-a716-446655440000',
          fullName: 'Abebe Kebede',
          email: 'abebe@example.com',
          roles: [UserRole.FARMER],
        }),
      );

      expect(response.body).not.toHaveProperty('passwordHash');
      expect(storedUser?.passwordHash).not.toBe(
        'SecurePassword123!',
      );
    });

    it('should reject duplicate email addresses', async () => {
      const registration = {
        fullName: 'Abebe Kebede',
        email: 'abebe@example.com',
        password: 'SecurePassword123!',
      };

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send(registration)
        .expect(201);

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send(registration)
        .expect(409);
    });

    it('should reject attempts to assign privileged roles', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Unauthorized Admin',
          email: 'admin@example.com',
          password: 'SecurePassword123!',
          roles: [UserRole.NATIONAL_ADMIN],
        })
        .expect(400);

      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('should reject invalid registration data', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'A',
          email: 'invalid-email',
          password: '123',
        })
        .expect(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should authenticate a registered user and return tokens', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Abebe Kebede',
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(201);

      const response = await request(app.getHttpServer() as App)
        .post('/api/v1/auth/login')
        .send({
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
          tokenType: 'Bearer',
          expiresIn: '15m',
          user: expect.objectContaining({
            email: 'abebe@example.com',
            roles: [UserRole.FARMER],
          }),
        }),
      );

      expect(storedUser?.refreshTokenHash).toBeTruthy();
      expect(storedUser?.refreshTokenHash).not.toBe(
        response.body.refreshToken,
      );
    });

    it('should reject incorrect credentials', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Abebe Kebede',
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(201);

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/login')
        .send({
          email: 'abebe@example.com',
          password: 'WrongPassword123!',
        })
        .expect(401);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should reject requests without an access token', async () => {
      await request(app.getHttpServer() as App)
        .get('/api/v1/auth/me')
        .expect(401);
    });

    it('should reject invalid access tokens', async () => {
      await request(app.getHttpServer() as App)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should return the authenticated user profile', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Abebe Kebede',
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(201);

      const login = await request(app.getHttpServer() as App)
        .post('/api/v1/auth/login')
        .send({
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(200);

      await request(app.getHttpServer() as App)
        .get('/api/v1/auth/me')
        .set(
          'Authorization',
          `Bearer ${login.body.accessToken}`,
        )
        .expect(200)
        .expect(({ body }) => {
          expect(body).toEqual(
            expect.objectContaining({
              fullName: 'Abebe Kebede',
              email: 'abebe@example.com',
              roles: [UserRole.FARMER],
              isActive: true,
            }),
          );

          expect(body).not.toHaveProperty('passwordHash');
          expect(body).not.toHaveProperty('refreshTokenHash');
        });
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('should rotate refresh tokens and reject reuse of the old token', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Abebe Kebede',
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(201);

      const login = await request(app.getHttpServer() as App)
        .post('/api/v1/auth/login')
        .send({
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(200);

      const oldRefreshToken = login.body.refreshToken;

      const refresh = await request(app.getHttpServer() as App)
        .post('/api/v1/auth/refresh')
        .send({
          refreshToken: oldRefreshToken,
        })
        .expect(200);

      expect(refresh.body).toEqual(
        expect.objectContaining({
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
          tokenType: 'Bearer',
        }),
      );

      expect(refresh.body.refreshToken).not.toBe(oldRefreshToken);

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/refresh')
        .send({
          refreshToken: oldRefreshToken,
        })
        .expect(401);

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/refresh')
        .send({
          refreshToken: refresh.body.refreshToken,
        })
        .expect(200);
    });

    it('should reject an invalid refresh token', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/refresh')
        .send({
          refreshToken: 'invalid-refresh-token',
        })
        .expect(401);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should revoke the refresh token', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Abebe Kebede',
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(201);

      const login = await request(app.getHttpServer() as App)
        .post('/api/v1/auth/login')
        .send({
          email: 'abebe@example.com',
          password: 'SecurePassword123!',
        })
        .expect(200);

      const refreshToken = login.body.refreshToken;

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/logout')
        .send({ refreshToken })
        .expect(200)
        .expect(({ body }) => {
          expect(body.message).toBe('Logged out successfully');
        });

      expect(storedUser?.refreshTokenHash).toBeNull();

      await request(app.getHttpServer() as App)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(401);
    });
  });
});
