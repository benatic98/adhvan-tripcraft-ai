import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';

import { UsersService } from '../../users/users.service';
import { AgenciesService } from '../../agencies/agencies.service';

import {
  AuthenticatedUser,
  JwtPayload,
} from '../interfaces/authenticated-user.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly agenciesService: AgenciesService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          const cookieName =
            configService.get<string>('JWT_COOKIE_NAME') ?? 'tripcraft_access';

          const cookieValue: unknown = request.cookies?.[cookieName];

          return typeof cookieValue === 'string' ? cookieValue : null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload.sub || !payload.agencyId) {
      throw new UnauthorizedException('Invalid authentication token');
    }

    try {
      const user = await this.usersService.findAuthRecordById(payload.sub);

      if (!user.isActive || user.agencyId !== payload.agencyId) {
        throw new UnauthorizedException('Account is inactive or invalid');
      }

      // Verify JWT token version against the database.
      if (
        typeof payload.tokenVersion !== 'number' ||
        payload.tokenVersion !== user.tokenVersion
      ) {
        throw new UnauthorizedException(
          'Session expired. Please log in again.',
        );
      }

      const agency = await this.agenciesService.findById(user.agencyId);

      if (!agency.isActive) {
        throw new UnauthorizedException('Agency is inactive');
      }

      // Always use the current database role.
      return {
        id: user.id,
        agencyId: user.agencyId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
