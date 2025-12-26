import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('organizations')
@Controller('organizations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('current')
  @ApiOperation({ summary: 'Get current organization details' })
  async getCurrent(@CurrentUser('orgId') orgId: string) {
    return this.organizationsService.findById(orgId);
  }

  @Get('current/stats')
  @ApiOperation({ summary: 'Get current organization statistics' })
  async getStats(@CurrentUser('orgId') orgId: string) {
    return this.organizationsService.getStats(orgId);
  }

  @Patch('current')
  @ApiOperation({ summary: 'Update current organization' })
  async update(
    @CurrentUser('orgId') orgId: string,
    @Body() updateDto: { name?: string; logoUrl?: string; settings?: Record<string, unknown> },
  ) {
    return this.organizationsService.update(orgId, updateDto);
  }
}
