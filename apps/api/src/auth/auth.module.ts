import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { UsersModule } from '../users/users.module';
import { AgenciesModule } from '../agencies/agencies.module';

import { AuthService } from './auth.service';
import { CsrfController } from './csrf.controller';
import { AuthController } from './auth.controller';
import { CsrfService } from './strategies/csrf.service';
import { JwtStrategy } from './strategies/jwt.strategy';

import { CsrfGuard } from './guards/csrf.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';

import { SequelizeModule } from '@nestjs/sequelize';
import { LoginAttempt } from './models/login-attempt.model';

import { LoginAttemptsService } from './login-attempts.service';

import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    ConfigModule,
    UsersModule,
    EmailModule,
    forwardRef(() => AgenciesModule),
    SequelizeModule.forFeature([LoginAttempt]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '8h' },
      }),
    }),
  ],
  controllers: [CsrfController, AuthController],
  providers: [
    AuthService,
    LoginAttemptsService,
    CsrfService,
    JwtStrategy,
    CsrfGuard,
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [
    AuthService,
    CsrfService,
    CsrfGuard,
    JwtAuthGuard,
    RolesGuard,
    JwtModule,
  ],
})
export class AuthModule {}
