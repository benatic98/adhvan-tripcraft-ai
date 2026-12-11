import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import * as bcrypt from 'bcryptjs';

import { AppModule } from '../../app.module';
import { Agency } from '../../agencies/models/agency.model';
import { User, UserRole } from '../../users/models/user.model';

async function seedInitialAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const agencyModel = app.get<typeof Agency>(getModelToken(Agency));
    const userModel = app.get<typeof User>(getModelToken(User));
    const sequelize = app.get(Sequelize);

    const agencyName = process.env.INITIAL_AGENCY_NAME;
    const fullName = process.env.INITIAL_ADMIN_NAME;
    const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.INITIAL_ADMIN_PASSWORD;

    if (!agencyName || !fullName || !email || !password) {
      throw new Error('Missing initial agency or admin environment variables');
    }

    if (password.length < 12) {
      throw new Error(
        'Initial admin password must contain at least 12 characters',
      );
    }

    await sequelize.transaction(async (transaction) => {
      // Find or create the agency
      let agency = await agencyModel.findOne({
        where: { name: agencyName },
        transaction,
      });

      if (!agency) {
        agency = await agencyModel.create(
          {
            name: agencyName,
            isActive: true,
          } as Agency,
          { transaction },
        );

        console.log('Agency created successfully.');
      } else {
        console.log('Agency already exists.');
      }

      // Prevent duplicate administrator creation
      const existingUser = await userModel.findOne({
        where: { email },
        transaction,
      });

      if (existingUser) {
        if (existingUser.agencyId !== agency.id) {
          throw new Error('Admin email already belongs to another agency.');
        }

        if (existingUser.role !== UserRole.ADMIN) {
          throw new Error('The existing email belongs to a non-admin account.');
        }

        console.log('Initial ADMIN already exists. No changes made.');
        return;
      }

      // Hash password before storing
      const passwordHash = await bcrypt.hash(password, 12);

      await userModel.create(
        {
          agencyId: agency.id,
          fullName,
          email,
          passwordHash,
          role: UserRole.ADMIN,
          isActive: true,
        } as User,
        { transaction },
      );

      console.log('Initial ADMIN account created successfully.');
    });
  } finally {
    await app.close();
  }
}

void seedInitialAdmin().catch((error: unknown) => {
  console.error(
    'Initial admin setup failed:',
    error instanceof Error ? error.message : 'Unknown error',
  );
  process.exitCode = 1;
});
