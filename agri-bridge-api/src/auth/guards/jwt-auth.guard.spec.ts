import { Reflector } from '@nestjs/core';

import { JwtAuthGuard } from './jwt-auth.guard';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

describe('JwtAuthGuard', () => {
  const getAllAndOverride = jest.fn();
  let guard: JwtAuthGuard;
  let reflector: jest.Mocked<Reflector>;

  const context = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
  } as any;

  beforeEach(() => {
    reflector = {
      getAllAndOverride,
    } as any;

    guard = new JwtAuthGuard(reflector);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should allow access to public routes without authentication', () => {
    reflector.getAllAndOverride.mockReturnValue(true);

    const result = guard.canActivate(context);

    expect(result).toBe(true);

    expect(getAllAndOverride).toHaveBeenCalledWith(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );
  });

  it('should delegate protected routes to Passport JWT authentication', () => {
    reflector.getAllAndOverride.mockReturnValue(false);

    const passportGuardPrototype = Object.getPrototypeOf(
      JwtAuthGuard.prototype,
    );

    const passportSpy = jest
      .spyOn(passportGuardPrototype, 'canActivate')
      .mockReturnValue(true);

    const result = guard.canActivate(context);

    expect(passportSpy).toHaveBeenCalledWith(context);
    expect(result).toBe(true);
  });

  it('should also delegate when public metadata is undefined', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    const passportGuardPrototype = Object.getPrototypeOf(
      JwtAuthGuard.prototype,
    );

    const passportSpy = jest
      .spyOn(passportGuardPrototype, 'canActivate')
      .mockReturnValue(false);

    const result = guard.canActivate(context);

    expect(passportSpy).toHaveBeenCalledWith(context);
    expect(result).toBe(false);
  });
});
