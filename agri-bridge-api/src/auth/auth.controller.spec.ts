
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  const registerMock = jest.fn();
  const loginMock = jest.fn();
  const refreshMock = jest.fn();
  const logoutMock = jest.fn();
  const getProfileMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    authService = {
      register: registerMock,
      login: loginMock,
      refresh: refreshMock,
      logout: logoutMock,
      getProfile: getProfileMock,
    } as unknown as jest.Mocked<AuthService>;

    controller = new AuthController(authService);
  });

  it('should register a user', async () => {
    const dto = {
      fullName: 'Test Farmer',
      email: 'farmer.test@example.com',
      password: 'SecurePassword@2026',
    };

    const expected = { id: 'user-1' };

    registerMock.mockResolvedValue(expected as any);

    await expect(controller.register(dto)).resolves.toBe(expected);

    expect(registerMock).toHaveBeenCalledWith(dto);
  });

  it('should log in a user', async () => {
    const dto = {
      email: 'farmer.test@example.com',
      password: 'SecurePassword@2026',
    };

    const expected = { accessToken: 'access-token' };

    loginMock.mockResolvedValue(expected as any);

    await expect(controller.login(dto)).resolves.toBe(expected);

    expect(loginMock).toHaveBeenCalledWith(dto);
  });

  it('should refresh authentication tokens', async () => {
    const dto = { refreshToken: 'refresh-token' };
    const expected = { accessToken: 'new-access-token' };

    refreshMock.mockResolvedValue(expected as any);

    await expect(controller.refresh(dto)).resolves.toBe(expected);

    expect(refreshMock).toHaveBeenCalledWith('refresh-token');
  });

  it('should log out a user', async () => {
    const dto = { refreshToken: 'refresh-token' };
    const expected = { message: 'Logged out successfully' };

    logoutMock.mockResolvedValue(expected);

    await expect(controller.logout(dto)).resolves.toBe(expected);

    expect(logoutMock).toHaveBeenCalledWith('refresh-token');
  });

  it('should return the authenticated user profile', async () => {
    const expected = { id: 'user-1' };

    getProfileMock.mockResolvedValue(expected as any);

    const request = {
      user: {
        id: 'user-1',
        roles: ['FARMER'],
      },
    } as any;

    await expect(controller.me(request)).resolves.toBe(expected);

    expect(getProfileMock).toHaveBeenCalledWith('user-1');
  });
});
