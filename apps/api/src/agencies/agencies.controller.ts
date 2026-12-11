import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';

import { AgenciesService } from './agencies.service';
import { UpdateAgencyDto } from './dto/update-agency.dto';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';

import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../users/models/user.model';

@Controller('api/agencies')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AgenciesController {
  constructor(private readonly agenciesService: AgenciesService) {}

  /**
   * Get the authenticated user's agency profile.
   * Access: ADMIN and AGENT
   */
  @Get('me')
  async getMyAgency(@CurrentUser() user: AuthenticatedUser) {
    return this.agenciesService.findForUser(user.agencyId);
  }

  /**
   * Update the authenticated user's agency profile.
   * Access: ADMIN only
   */
  @Patch('me')
  @Roles(UserRole.ADMIN)
  @UseGuards(CsrfGuard)
  async updateMyAgency(
    @CurrentUser() user: AuthenticatedUser,
    @Body() updateAgencyDto: UpdateAgencyDto,
  ) {
    return this.agenciesService.updateForUser(user.agencyId, updateAgencyDto);
  }
}
