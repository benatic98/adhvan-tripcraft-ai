import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';

import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from './models/user.model';
import { UpdateAgentStatusDto } from './dto/update-agent-status.dto';
import { ResetAgentPasswordDto } from './dto/reset-agent-password.dto';

import { UpdateMyProfileDto } from './dto/update-my-profile.dto';
import { RequestEmailVerificationDto } from './dto/request-email-verification.dto';
import { VerifyEmailOtpDto } from './dto/verify-email-otp.dto';

@Controller('api/users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Create an agent
  @Post('agents')
  @Roles(UserRole.ADMIN)
  @UseGuards(CsrfGuard)
  async createAgent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createAgentDto: CreateAgentDto,
  ) {
    return this.usersService.create({
      agencyId: user.agencyId,
      fullName: createAgentDto.fullName,
      email: createAgentDto.email,
      password: createAgentDto.password,
      role: UserRole.AGENT,
    });
  }

  // Get agents with pagination and search
  @Get('agents')
  @Roles(UserRole.ADMIN)
  async getAgents(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
  ) {
    return this.usersService.findAgents(
      user.agencyId,
      Number(page),
      Number(limit),
      search,
    );
  }

  // Get a single agent by ID
  @Get('agents/:id')
  @Roles(UserRole.ADMIN)
  async getAgent(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') agentId: string,
  ) {
    return this.usersService.findAgentById(user.agencyId, agentId);
  }

  // Update an agent
  @Patch('agents/:id')
  @Roles(UserRole.ADMIN)
  @UseGuards(CsrfGuard)
  async updateAgent(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') agentId: string,
    @Body() updateAgentDto: UpdateAgentDto,
  ) {
    return this.usersService.updateAgent(
      user.agencyId,
      agentId,
      updateAgentDto,
    );
  }

  // Activate or deactivate an agent
  @Patch('agents/:id/status')
  @Roles(UserRole.ADMIN)
  @UseGuards(CsrfGuard)
  async updateAgentStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') agentId: string,
    @Body() updateAgentStatusDto: UpdateAgentStatusDto,
  ) {
    return this.usersService.updateAgentStatus(
      user.agencyId,
      agentId,
      updateAgentStatusDto.isActive,
    );
  }

  // Reset an agent's password
  @Patch('agents/:id/reset-password')
  @Roles(UserRole.ADMIN)
  @UseGuards(CsrfGuard)
  async resetAgentPassword(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') agentId: string,
    @Body() resetAgentPasswordDto: ResetAgentPasswordDto,
  ) {
    return this.usersService.resetAgentPassword(
      user.agencyId,
      agentId,
      resetAgentPasswordDto.password,
    );
  }

  // Get the authenticated user's profile
  @Get('me')
  async getMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.findById(user.id);
  }

  // Update the authenticated user's profile
  @Patch('me')
  @UseGuards(CsrfGuard)
  async updateMyProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() updateMyProfileDto: UpdateMyProfileDto,
  ) {
    return this.usersService.updateMyProfile(user.id, updateMyProfileDto);
  }

  // Request email verification OTP
  @Post('me/email-verification/request')
  @UseGuards(CsrfGuard)
  async requestEmailVerification(
    @CurrentUser() user: AuthenticatedUser,
    @Body() requestEmailVerificationDto: RequestEmailVerificationDto,
  ) {
    return this.usersService.requestEmailVerification(
      user.id,
      requestEmailVerificationDto.email,
    );
  }

  // Verify OTP and update email address
  @Post('me/email-verification/verify')
  @UseGuards(CsrfGuard)
  async verifyEmailOtp(
    @CurrentUser() user: AuthenticatedUser,
    @Body() verifyEmailOtpDto: VerifyEmailOtpDto,
  ) {
    return this.usersService.verifyEmailOtp(user.id, verifyEmailOtpDto.otp);
  }
}
