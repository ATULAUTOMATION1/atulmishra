import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string, params: {
    page?: number;
    limit?: number;
    search?: string;
    lifecycleStage?: string;
    tags?: string[];
  }) {
    const { page = 1, limit = 20, search, lifecycleStage, tags } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { organizationId };

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (lifecycleStage) {
      where.lifecycleStage = lifecycleStage;
    }

    const [contacts, total] = await Promise.all([
      this.prisma.contact.findMany({
        where,
        include: {
          tags: { include: { tag: true } },
          assignedTo: { select: { id: true, firstName: true, lastName: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.contact.count({ where }),
    ]);

    return {
      data: contacts.map(c => ({
        ...c,
        tags: c.tags.map(t => t.tag),
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: skip + contacts.length < total,
        hasPrevPage: page > 1,
      },
    };
  }

  async findById(id: string, organizationId: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, organizationId },
      include: {
        tags: { include: { tag: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true } },
        activities: {
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: { performedBy: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    return {
      ...contact,
      tags: contact.tags.map(t => t.tag),
    };
  }

  async create(organizationId: string, data: {
    phone: string;
    phoneCountryCode?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    lifecycleStage?: string;
    customFields?: Record<string, unknown>;
    tags?: string[];
  }) {
    // Check for duplicate phone
    const existing = await this.prisma.contact.findFirst({
      where: { organizationId, phone: data.phone },
    });

    if (existing) {
      throw new ConflictException('Contact with this phone number already exists');
    }

    const contact = await this.prisma.contact.create({
      data: {
        organizationId,
        phone: data.phone,
        phoneCountryCode: data.phoneCountryCode,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        lifecycleStage: data.lifecycleStage as any || 'SUBSCRIBER',
        customFields: data.customFields || {},
      },
    });

    return contact;
  }

  async update(id: string, organizationId: string, data: {
    phone?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    lifecycleStage?: string;
    customFields?: Record<string, unknown>;
  }) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, organizationId },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    return this.prisma.contact.update({
      where: { id },
      data: {
        ...data,
        lifecycleStage: data.lifecycleStage as any,
      },
    });
  }

  async delete(id: string, organizationId: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, organizationId },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    await this.prisma.contact.delete({ where: { id } });
    return { success: true };
  }
}
