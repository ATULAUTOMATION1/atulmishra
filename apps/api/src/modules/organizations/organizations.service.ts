import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    return org;
  }

  async update(id: string, data: { name?: string; logoUrl?: string; settings?: Record<string, unknown> }) {
    return this.prisma.organization.update({
      where: { id },
      data,
    });
  }

  async getStats(organizationId: string) {
    const [contactCount, conversationCount, messageCount, memberCount] = await Promise.all([
      this.prisma.contact.count({ where: { organizationId } }),
      this.prisma.conversation.count({ where: { organizationId } }),
      this.prisma.message.count({
        where: { conversation: { organizationId } },
      }),
      this.prisma.organizationMembership.count({
        where: { organizationId, isActive: true },
      }),
    ]);

    const activeConversations = await this.prisma.conversation.count({
      where: { organizationId, status: 'OPEN' },
    });

    return {
      totalContacts: contactCount,
      totalConversations: conversationCount,
      activeConversations,
      totalMessages: messageCount,
      teamMembers: memberCount,
    };
  }
}
