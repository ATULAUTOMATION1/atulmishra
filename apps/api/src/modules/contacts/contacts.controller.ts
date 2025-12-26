import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ContactsService } from './contacts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('contacts')
@Controller('contacts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Get()
  @ApiOperation({ summary: 'List all contacts with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @CurrentUser('orgId') orgId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('lifecycleStage') lifecycleStage?: string,
  ) {
    return this.contactsService.findAll(orgId, { page, limit, search, lifecycleStage });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a contact by ID' })
  async findOne(
    @CurrentUser('orgId') orgId: string,
    @Param('id') id: string,
  ) {
    return this.contactsService.findById(id, orgId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new contact' })
  async create(
    @CurrentUser('orgId') orgId: string,
    @Body() createDto: {
      phone: string;
      phoneCountryCode?: string;
      email?: string;
      firstName?: string;
      lastName?: string;
      lifecycleStage?: string;
      customFields?: Record<string, unknown>;
      tags?: string[];
    },
  ) {
    return this.contactsService.create(orgId, createDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a contact' })
  async update(
    @CurrentUser('orgId') orgId: string,
    @Param('id') id: string,
    @Body() updateDto: {
      phone?: string;
      email?: string;
      firstName?: string;
      lastName?: string;
      lifecycleStage?: string;
      customFields?: Record<string, unknown>;
    },
  ) {
    return this.contactsService.update(id, orgId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a contact' })
  async delete(
    @CurrentUser('orgId') orgId: string,
    @Param('id') id: string,
  ) {
    return this.contactsService.delete(id, orgId);
  }
}
