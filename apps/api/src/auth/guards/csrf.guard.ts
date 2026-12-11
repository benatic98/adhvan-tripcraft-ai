import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

import { CsrfService } from '../strategies/csrf.service';

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private readonly csrfService: CsrfService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    // Safe HTTP methods do not change server-side data.
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

    if (safeMethods.includes(request.method.toUpperCase())) {
      return true;
    }

    // Accept requests only from the configured frontend origin.
    const frontendOrigin =
      this.configService.getOrThrow<string>('FRONTEND_ORIGIN');

    const requestOrigin = request.headers.origin;

    if (requestOrigin !== frontendOrigin) {
      throw new ForbiddenException('Invalid request origin');
    }

    // Read the CSRF token from the cookie and request header.
    const cookieName =
      this.configService.get<string>('CSRF_COOKIE_NAME') ?? 'tripcraft_csrf';

    const cookieToken: unknown = request.cookies?.[cookieName];

    const headerValue = request.headers['x-csrf-token'];

    const headerToken = Array.isArray(headerValue)
      ? headerValue[0]
      : headerValue;

    if (
      typeof cookieToken !== 'string' ||
      typeof headerToken !== 'string' ||
      cookieToken !== headerToken
    ) {
      throw new ForbiddenException('CSRF token missing or invalid');
    }

    if (!this.csrfService.verifyToken(cookieToken)) {
      throw new ForbiddenException('CSRF token verification failed');
    }

    return true;
  }
}
