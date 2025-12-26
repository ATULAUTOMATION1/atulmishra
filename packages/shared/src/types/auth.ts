import { UUID, UserRole, TimestampFields } from './common';

export interface User extends TimestampFields {
  id: UUID;
  email: string;
  passwordHash?: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  isEmailVerified: boolean;
  lastLoginAt?: Date;
}

export interface OrganizationMembership extends TimestampFields {
  id: UUID;
  userId: UUID;
  organizationId: UUID;
  role: UserRole;
  permissions: UserPermissions;
  isActive: boolean;
}

export interface UserPermissions {
  contacts: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
    export: boolean;
  };
  conversations: {
    view: boolean;
    reply: boolean;
    assign: boolean;
    close: boolean;
  };
  chatbot: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
  };
  analytics: {
    view: boolean;
    export: boolean;
  };
  settings: {
    view: boolean;
    edit: boolean;
  };
  team: {
    view: boolean;
    invite: boolean;
    edit: boolean;
    remove: boolean;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthenticatedUser {
  user: Omit<User, 'passwordHash'>;
  membership: OrganizationMembership;
  organization: {
    id: UUID;
    name: string;
  };
}

export interface JwtPayload {
  sub: UUID; // user id
  email: string;
  orgId: UUID;
  role: UserRole;
  iat: number;
  exp: number;
}
