import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { z } from 'zod';
import { HealthModule } from './health/health.module';
import { Agency } from './agencies/models/agency.model';
import { User } from './users/models/user.model';
import { AgenciesModule } from './agencies/agencies.module';
import { UsersModule } from './users/users.module';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { EmailVerification } from './users/models/email-verification.model';

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive(),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_DATABASE: z.string().min(1),

  OLLAMA_BASE_URL: z.string().url(),
  OLLAMA_MODEL: z.string().min(1),

  JWT_SECRET: z.string().min(32),
  CSRF_SECRET: z.string().min(32),
  EMAIL_OTP_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('8h'),

  INITIAL_AGENCY_NAME: z.string().min(1).optional(),
  INITIAL_ADMIN_NAME: z.string().min(1).optional(),
  INITIAL_ADMIN_EMAIL: z.string().email().optional(),
  INITIAL_ADMIN_PASSWORD: z.string().min(12).optional(),

  FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
  JWT_COOKIE_NAME: z.string().min(1).default('tripcraft_access'),
  CSRF_COOKIE_NAME: z.string().min(1).default('tripcraft_csrf'),

  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive().default(2525),
  SMTP_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  SMTP_USER: z.string().min(1),
  SMTP_PASSWORD: z.string().min(1),
  SMTP_FROM_NAME: z.string().min(1).default('TripCraft AI'),
  SMTP_FROM_EMAIL: z.string().email(),
});

@Module({
  imports: [
    AuthModule,
    AgenciesModule,
    UsersModule,
    HealthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(process.cwd(), '.env'),
      validate: (config) => envSchema.parse(config),
    }),

    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 100,
      },
    ]),

    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        dialect: 'postgres',
        host: configService.getOrThrow<string>('DB_HOST'),
        port: configService.getOrThrow<number>('DB_PORT'),
        username: configService.getOrThrow<string>('DB_USERNAME'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_DATABASE'),

        models: [Agency, User, EmailVerification],
        autoLoadModels: true,
        synchronize: false,
        logging: false,
        retry: {
          max: 3,
        },
      }),
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
