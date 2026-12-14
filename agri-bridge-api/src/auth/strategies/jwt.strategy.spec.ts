
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { JwtStrategy } from './jwt.strategy';
import { UsersService } from '../../users/users.service';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let usersService: jest.Mocked<UsersService>;
  let configService: jest.Mocked<ConfigService>;

  const userId = '93c266cf-0000-4000-8000-000000000001';

  const findByIdMock = jest.fn();
  const getOrThrowMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    usersService = {
      findById: findByIdMock,
    } as unknown as jest.Mocked<UsersService>;

    configService = {
      getOrThrow: getOrThrowMock.mockReturnValue('test-access-secret'),
    } as unknown as jest.Mocked<ConfigService>;

    strategy = new JwtStrategy(configService, usersService);
  });

  it('should configure the access token secret', () => {
    expect(getOrThrowMock).toHaveBeenCalledWith(
      'JWT_ACCESS_SECRET',
    );
  });

  it('should reject a payload without a subject', async () => {
    await expect(
      strategy.validate({ sub: '' }),
    ).rejects.toThrow(UnauthorizedException);

    expect(findByIdMock).not.toHaveBeenCalled();
  });

  it('should reject a user who does not exist', async () => {
    findByIdMock.mockResolvedValue(null as any);

    await expect(
      strategy.validate({ sub: userId }),
    ).rejects.toThrow(UnauthorizedException);

    expect(findByIdMock).toHaveBeenCalledWith(userId);
  });

  it('should reject an inactive user', async () => {
    findByIdMock.mockResolvedValue({
      id: userId,
      roles: ['FARMER'],
      isActive: false,
    } as any);

    await expect(
      strategy.validate({ sub: userId }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should return the authenticated user ID and roles', async () => {
    findByIdMock.mockResolvedValue({
      id: userId,
      roles: ['FARMER'],
      isActive: true,
    } as any);

    await expect(
      strategy.validate({ sub: userId }),
    ).resolves.toEqual({
      id: userId,
      roles: ['FARMER'],
    });
  });
});
