import { Controller, Get, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

import { CsrfService } from './strategies/csrf.service';

@Controller('api/auth')
export class CsrfController {
  constructor(
    private readonly csrfService: CsrfService,
    private readonly configService: ConfigService,
  ) {}

  @Get('csrf')
  getCsrfToken(@Res({ passthrough: true }) response: Response) {
    const token = this.csrfService.createToken();

    const cookieName =
      this.configService.get<string>('CSRF_COOKIE_NAME') ?? 'tripcraft_csrf';

    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    response.cookie(cookieName, token, {
      httpOnly: false,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    return {
      success: true,
      message: 'CSRF token generated successfully',
    };
  }
}
