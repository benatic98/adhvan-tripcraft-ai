import { UserRole } from '../../users/models/user.model';

export interface AuthenticatedUser {
  id: string;
  agencyId: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface JwtPayload {
  sub: string;
  agencyId: string;
  role: UserRole;
  tokenVersion: number;
  iat?: number;
  exp?: number;
}
