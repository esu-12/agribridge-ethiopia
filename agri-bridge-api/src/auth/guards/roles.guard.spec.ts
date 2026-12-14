
import { Reflector } from '@nestjs/core';

import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: jest.Mocked<Reflector>;

  const handler = jest.fn();
  const controller = jest.fn();
  const getAllAndOverrideMock = jest.fn();

  const createContext = (roles?: UserRole[]) =>
    ({
      getHandler: () => handler,
      getClass: () => controller,
      switchToHttp: () => ({
        getRequest: () => ({
          user: roles ? { roles } : undefined,
        }),
      }),
    }) as any;

  beforeEach(() => {
    jest.clearAllMocks();

    reflector = {
      getAllAndOverride: getAllAndOverrideMock,
    } as any;

    guard = new RolesGuard(reflector);
  });

  it('should allow access when no roles are required', () => {
    getAllAndOverrideMock.mockReturnValue(undefined);

    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('should allow access when the required roles array is empty', () => {
    getAllAndOverrideMock.mockReturnValue([]);

    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('should allow a user with a matching role', () => {
    getAllAndOverrideMock.mockReturnValue([
      UserRole.REGIONAL_ADMIN,
    ]);

    expect(
      guard.canActivate(
        createContext([UserRole.REGIONAL_ADMIN]),
      ),
    ).toBe(true);
  });

  it('should allow access when the user has one of multiple required roles', () => {
    getAllAndOverrideMock.mockReturnValue([
      UserRole.REGIONAL_ADMIN,
      UserRole.NATIONAL_ADMIN,
    ]);

    expect(
      guard.canActivate(
        createContext([UserRole.NATIONAL_ADMIN]),
      ),
    ).toBe(true);
  });

  it('should deny access when the user has no matching role', () => {
    getAllAndOverrideMock.mockReturnValue([
      UserRole.REGIONAL_ADMIN,
    ]);

    expect(
      guard.canActivate(createContext([UserRole.FARMER])),
    ).toBe(false);
  });

  it('should deny access when the request has no authenticated user', () => {
    getAllAndOverrideMock.mockReturnValue([
      UserRole.REGIONAL_ADMIN,
    ]);

    expect(guard.canActivate(createContext())).toBe(false);
  });

  it('should check handler and controller metadata', () => {
    getAllAndOverrideMock.mockReturnValue([]);

    guard.canActivate(createContext());

    expect(getAllAndOverrideMock).toHaveBeenCalledWith(
      ROLES_KEY,
      [handler, controller],
    );
  });
});
