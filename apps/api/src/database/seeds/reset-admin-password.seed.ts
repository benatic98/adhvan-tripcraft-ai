import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/sequelize';
import * as bcrypt from 'bcryptjs';

import { AppModule } from '../../app.module';
import { User, UserRole } from '../../users/models/user.model';

async function resetAdminPassword() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const userModel = app.get<typeof User>(getModelToken(User));

    const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.INITIAL_ADMIN_PASSWORD;

    if (!email || !password || password.length < 12) {
      throw new Error('Invalid admin email or password configuration.');
    }

    const admin = await userModel.findOne({
      where: {
        role: UserRole.ADMIN,
      },
    });

    if (!admin) {
      throw new Error('Existing ADMIN account was not found.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await admin.update({
      passwordHash,
      tokenVersion: admin.tokenVersion + 1,
    });

    console.log('ADMIN password reset successfully.');
    console.log(`Admin email: ${admin.email}`);
    console.log('Existing agency and user records preserved.');
  } finally {
    await app.close();
  }
}

void resetAdminPassword().catch((error: unknown) => {
  console.error(
    'ADMIN password reset failed:',
    error instanceof Error ? error.message : 'Unknown error',
  );
  process.exitCode = 1;
});
