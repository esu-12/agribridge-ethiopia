export type UserRole =
  | "FARMER"
  | "BUYER"
  | "COOPERATIVE"
  | "AGRICULTURAL_EXPERT"
  | "EXTENSION_WORKER"
  | "TRANSPORT_PROVIDER"
  | "REGIONAL_ADMIN"
  | "NATIONAL_ADMIN";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  roles: UserRole[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: string;
  user: AuthUser;
}

export type PublicRegistrationRole = "FARMER" | "BUYER";

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: PublicRegistrationRole;
}

export interface RegisterResponse {
  id: string;
  fullName: string;
  email: string;
  roles: UserRole[];
  createdAt: string;
}
