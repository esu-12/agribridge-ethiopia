
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';

import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

describe('AuthService', () => {
  let authService: AuthService;

  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;
  let configService: jest.Mocked<ConfigService>;

  const password = 'SecurePassword@2026';
  const userId = '93c266cf-0000-4000-8000-000000000001';

  const findByEmailMock = jest.fn();
  const findByEmailForAuthMock = jest.fn();
  const createMock = jest.fn();
  const updateRefreshTokenHashMock = jest.fn();
  const findByIdForRefreshMock = jest.fn();
  const findByIdMock = jest.fn();
  const signAsyncMock = jest.fn();
  const verifyAsyncMock = jest.fn();

  let passwordHash: string;

  const createUser = (overrides: Record<string, unknown> = {}) =>
    ({
      id: userId,
      fullName: 'Test Farmer',
      email: 'farmer.test@example.com',
      passwordHash,
      roles: ['FARMER'],
      isActive: true,
      refreshTokenHash: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      ...overrides,
    }) as any;

  beforeEach(async () => {
    jest.clearAllMocks();

    passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    usersService = {
      findByEmail: findByEmailMock,
      findByEmailForAuth: findByEmailForAuthMock,
      create: createMock,
      updateRefreshTokenHash: updateRefreshTokenHashMock,
      findByIdForRefresh: findByIdForRefreshMock,
      findById: findByIdMock,
    } as unknown as jest.Mocked<UsersService>;

    jwtService = {
      signAsync: signAsyncMock,
      verifyAsync: verifyAsyncMock,
    } as unknown as jest.Mocked<JwtService>;

    configService = {
      get: jest.fn(),
      getOrThrow: jest.fn(),
    } as unknown as jest.Mocked<ConfigService>;

    configService.get.mockImplementation((key: string) => {
      if (key === 'JWT_ACCESS_EXPIRES_IN') return '15m';
      if (key === 'JWT_REFRESH_EXPIRES_IN') return '7d';
      return undefined;
    });

    configService.getOrThrow.mockReturnValue('test-refresh-secret');

    authService = new AuthService(
      usersService,
      jwtService,
      configService,
    );
  });

  describe('register', () => {
    it('should register a user and normalize their name and email', async () => {
      findByEmailMock.mockResolvedValue(null as any);

      createMock.mockImplementation(async (data: any) =>
        createUser({
          fullName: data.fullName,
          email: data.email,
          passwordHash: data.passwordHash,
        }),
      );

      const result = await authService.register({
        fullName: '  Test Farmer  ',
        email: '  FARMER.TEST@EXAMPLE.COM  ',
        password,
      });

      expect(findByEmailMock).toHaveBeenCalledWith(
        'farmer.test@example.com',
      );

      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: 'Test Farmer',
          email: 'farmer.test@example.com',
        }),
      );

      const savedData = createMock.mock.calls[0][0] as any;

      expect(
        await argon2.verify(savedData.passwordHash, password),
      ).toBe(true);

      expect(result).toEqual(
        expect.objectContaining({
          id: userId,
          fullName: 'Test Farmer',
          email: 'farmer.test@example.com',
          roles: ['FARMER'],
        }),
      );

      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should reject registration when the email already exists', async () => {
      findByEmailMock.mockResolvedValue(createUser() as any);

      await expect(
        authService.register({
          fullName: 'Test Farmer',
          email: 'farmer.test@example.com',
          password,
        }),
      ).rejects.toThrow(ConflictException);

      expect(createMock).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should authenticate an active user and return tokens', async () => {
      findByEmailForAuthMock.mockResolvedValue(
        createUser() as any,
      );

      signAsyncMock
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      updateRefreshTokenHashMock.mockResolvedValue(undefined as any);

      const result = await authService.login({
        email: 'farmer.test@example.com',
        password,
      });

      expect(findByEmailForAuthMock).toHaveBeenCalledWith(
        'farmer.test@example.com',
      );

      expect(signAsyncMock).toHaveBeenCalledTimes(2);

      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        tokenType: 'Bearer',
        expiresIn: '15m',
        user: {
          id: userId,
          fullName: 'Test Farmer',
          email: 'farmer.test@example.com',
          roles: ['FARMER'],
        },
      });

      const storedHash = updateRefreshTokenHashMock.mock.calls[0][1];

      expect(
        await argon2.verify(storedHash as string, 'refresh-token'),
      ).toBe(true);
    });

    it('should reject an unknown email', async () => {
      findByEmailForAuthMock.mockResolvedValue(null as any);

      await expect(
        authService.login({
          email: 'unknown@example.com',
          password,
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(signAsyncMock).not.toHaveBeenCalled();
    });

    it('should reject an incorrect password', async () => {
      findByEmailForAuthMock.mockResolvedValue(
        createUser() as any,
      );

      await expect(
        authService.login({
          email: 'farmer.test@example.com',
          password: 'WrongPassword@2026',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(signAsyncMock).not.toHaveBeenCalled();
    });

    it('should reject an inactive user', async () => {
      findByEmailForAuthMock.mockResolvedValue(
        createUser({ isActive: false }) as any,
      );

      await expect(
        authService.login({
          email: 'farmer.test@example.com',
          password,
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(signAsyncMock).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('should rotate refresh and access tokens', async () => {
      const oldRefreshToken = 'old-refresh-token';

      const oldRefreshHash = await argon2.hash(oldRefreshToken, {
        type: argon2.argon2id,
      });

      verifyAsyncMock.mockResolvedValue({
        sub: userId,
        roles: ['FARMER'],
      } as any);

      findByIdForRefreshMock.mockResolvedValue(
        createUser({
          refreshTokenHash: oldRefreshHash,
        }) as any,
      );

      signAsyncMock
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      updateRefreshTokenHashMock.mockResolvedValue(undefined as any);

      const result = await authService.refresh(oldRefreshToken);

      expect(findByIdForRefreshMock).toHaveBeenCalledWith(userId);

      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        tokenType: 'Bearer',
        expiresIn: '15m',
      });

      const newHash = updateRefreshTokenHashMock.mock.calls[0][1];

      expect(
        await argon2.verify(newHash as string, 'new-refresh-token'),
      ).toBe(true);
    });

    it('should reject an invalid refresh token', async () => {
      verifyAsyncMock.mockRejectedValue(new Error('Invalid token'));

      await expect(
        authService.refresh('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);

      expect(findByIdForRefreshMock).not.toHaveBeenCalled();
    });

    it('should reject a refresh token without a valid payload', async () => {
      verifyAsyncMock.mockResolvedValue({
        roles: ['FARMER'],
      } as any);

      await expect(
        authService.refresh('invalid-payload-token'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject a revoked refresh token', async () => {
      verifyAsyncMock.mockResolvedValue({
        sub: userId,
        roles: ['FARMER'],
      } as any);

      findByIdForRefreshMock.mockResolvedValue(
        createUser({ refreshTokenHash: null }) as any,
      );

      await expect(
        authService.refresh('revoked-token'),
      ).rejects.toThrow(UnauthorizedException);

      expect(updateRefreshTokenHashMock).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should clear the stored refresh token hash', async () => {
      const refreshToken = 'valid-refresh-token';

      const refreshHash = await argon2.hash(refreshToken, {
        type: argon2.argon2id,
      });

      verifyAsyncMock.mockResolvedValue({
        sub: userId,
      } as any);

      findByIdForRefreshMock.mockResolvedValue(
        createUser({
          refreshTokenHash: refreshHash,
        }) as any,
      );

      updateRefreshTokenHashMock.mockResolvedValue(undefined as any);

      const result = await authService.logout(refreshToken);

      expect(updateRefreshTokenHashMock).toHaveBeenCalledWith(
        userId,
        null,
      );

      expect(result).toEqual({
        message: 'Logged out successfully',
      });
    });

    it('should reject an invalid refresh token', async () => {
      verifyAsyncMock.mockRejectedValue(new Error('Invalid token'));

      await expect(
        authService.logout('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);

      expect(updateRefreshTokenHashMock).not.toHaveBeenCalled();
    });
  });

  describe('getProfile', () => {
    it('should return the profile of an active user', async () => {
      findByIdMock.mockResolvedValue(createUser() as any);

      const result = await authService.getProfile(userId);

      expect(findByIdMock).toHaveBeenCalledWith(userId);

      expect(result).toEqual(
        expect.objectContaining({
          id: userId,
          fullName: 'Test Farmer',
          email: 'farmer.test@example.com',
          roles: ['FARMER'],
          isActive: true,
        }),
      );

      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should reject a user who does not exist', async () => {
      findByIdMock.mockResolvedValue(null as any);

      await expect(
        authService.getProfile(userId),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an inactive user', async () => {
      findByIdMock.mockResolvedValue(
        createUser({ isActive: false }) as any,
      );

      await expect(
        authService.getProfile(userId),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
