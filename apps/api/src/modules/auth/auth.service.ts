import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { generateSlug } from '@atul-automation/shared';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Generate organization slug
    let slug = generateSlug(dto.organizationName);
    const existingOrg = await this.prisma.organization.findUnique({
      where: { slug },
    });
    if (existingOrg) {
      slug = `${slug}-${Date.now()}`;
    }

    // Create user, organization, and membership in transaction
    const result = await this.prisma.$transaction(async (tx) => {
      // Create organization
      const organization = await tx.organization.create({
        data: {
          name: dto.organizationName,
          slug,
          settings: {
            timezone: 'Asia/Kolkata',
            defaultLanguage: 'en',
            businessHours: {
              enabled: true,
              timezone: 'Asia/Kolkata',
              schedule: {
                monday: { enabled: true, start: '09:00', end: '18:00' },
                tuesday: { enabled: true, start: '09:00', end: '18:00' },
                wednesday: { enabled: true, start: '09:00', end: '18:00' },
                thursday: { enabled: true, start: '09:00', end: '18:00' },
                friday: { enabled: true, start: '09:00', end: '18:00' },
                saturday: { enabled: false, start: '09:00', end: '13:00' },
                sunday: { enabled: false, start: '09:00', end: '13:00' },
              },
            },
            branding: {
              primaryColor: '#6366f1',
              secondaryColor: '#8b5cf6',
            },
            notifications: {
              emailNotifications: true,
              newConversation: true,
              unreadMessages: true,
              dailyDigest: true,
            },
          },
        },
      });

      // Create user
      const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
      });

      // Create membership with owner role
      await tx.organizationMembership.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: 'OWNER',
          permissions: {
            contacts: { view: true, create: true, edit: true, delete: true, export: true },
            conversations: { view: true, reply: true, assign: true, close: true },
            chatbot: { view: true, create: true, edit: true, delete: true },
            analytics: { view: true, export: true },
            settings: { view: true, edit: true },
            team: { view: true, invite: true, edit: true, remove: true },
          },
        },
      });

      return { user, organization };
    });

    // Generate tokens
    const tokens = await this.generateTokens(
      result.user.id,
      result.user.email,
      result.organization.id,
      'OWNER',
    );

    return {
      user: this.sanitizeUser(result.user),
      organization: {
        id: result.organization.id,
        name: result.organization.name,
        slug: result.organization.slug,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: {
        memberships: {
          where: { isActive: true },
          include: {
            organization: true,
          },
          take: 1,
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const membership = user.memberships[0];
    if (!membership) {
      throw new BadRequestException('No active organization membership');
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const tokens = await this.generateTokens(
      user.id,
      user.email,
      membership.organizationId,
      membership.role,
    );

    return {
      user: this.sanitizeUser(user),
      organization: {
        id: membership.organization.id,
        name: membership.organization.name,
        slug: membership.organization.slug,
      },
      membership: {
        id: membership.id,
        role: membership.role,
        permissions: membership.permissions,
      },
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          memberships: {
            where: { organizationId: payload.orgId, isActive: true },
            take: 1,
          },
        },
      });

      if (!user || !user.memberships[0]) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const membership = user.memberships[0];
      return this.generateTokens(
        user.id,
        user.email,
        membership.organizationId,
        membership.role,
      );
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: string, organizationId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          where: { organizationId, isActive: true },
          include: {
            organization: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const membership = user.memberships[0];

    return {
      user: this.sanitizeUser(user),
      organization: membership?.organization
        ? {
            id: membership.organization.id,
            name: membership.organization.name,
            slug: membership.organization.slug,
            planType: membership.organization.planType,
          }
        : null,
      membership: membership
        ? {
            id: membership.id,
            role: membership.role,
            permissions: membership.permissions,
          }
        : null,
    };
  }

  private async generateTokens(
    userId: string,
    email: string,
    orgId: string,
    role: string,
  ) {
    const payload = { sub: userId, email, orgId, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
        expiresIn: '30d',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
    };
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...sanitized } = user;
    return sanitized;
  }
}
