import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

import { UsersService } from '../users/users.service';
import { AgenciesService } from '../agencies/agencies.service';

import { LoginAttemptsService } from './login-attempts.service';

import { EmailService } from '../email/email.service';

import {
  AuthenticatedUser,
  JwtPayload,
} from './interfaces/authenticated-user.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly agenciesService: AgenciesService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly loginAttemptsService: LoginAttemptsService,
    private readonly emailService: EmailService,
  ) {}

  async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Check whether this account is temporarily locked.
    const isLocked = await this.loginAttemptsService.isLocked(normalizedEmail);

    if (isLocked) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Find the user.
    const user = await this.usersService.findByEmail(normalizedEmail);

    // 3. Record a failed attempt for an unknown or inactive account.
    if (!user || !user.isActive) {
      await this.loginAttemptsService.recordFailure(normalizedEmail);
      throw new UnauthorizedException('Invalid email or password');
    }

    // 4. Verify the password.
    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      await this.loginAttemptsService.recordFailure(normalizedEmail);
      throw new UnauthorizedException('Invalid email or password');
    }

    // 5. Verify agency status.
    const agency = await this.agenciesService.findById(user.agencyId);

    if (!agency.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 6. Reset failed attempts after successful authentication.
    await this.loginAttemptsService.resetAttempts(normalizedEmail);

    // 7. Update last login.
    await this.usersService.updateLastLogin(user.id);

    // 8. Generate JWT.
    const payload: JwtPayload = {
      sub: user.id,
      agencyId: user.agencyId,
      role: user.role,
      tokenVersion: user.tokenVersion,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      agencyId: user.agencyId,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };

    return {
      accessToken,
      user: authenticatedUser,
    };
  }

  async validateUser(userId: string): Promise<AuthenticatedUser> {
    const user = await this.usersService.findById(userId);

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const agency = await this.agenciesService.findById(user.agencyId);

    if (!agency.isActive) {
      throw new UnauthorizedException('Agency is inactive');
    }

    return {
      id: user.id,
      agencyId: user.agencyId,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.usersService.findAuthRecordById(userId);

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    if (currentPassword === newPassword) {
      throw new UnauthorizedException(
        'New password must be different from the current password',
      );
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await user.update({
      passwordHash: newPasswordHash,
      tokenVersion: user.tokenVersion + 1,
    });
  }

  async logout(userId: string): Promise<void> {
    const user = await this.usersService.findAuthRecordById(userId);

    await user.increment('tokenVersion');
  }

  async testEmail(to: string) {
    await this.emailService.sendEmail({
      to,
      subject: 'TripCraft AI - SMTP Test',
      html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>TripCraft AI</h2>
        <p>Your development SMTP configuration is working successfully.</p>
        <p>This is a test email from your NestJS application.</p>
      </div>
    `,
    });

    return {
      success: true,
      message: 'Test email sent successfully',
    };
  }
}
