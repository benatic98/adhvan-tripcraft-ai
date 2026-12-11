import { Module, forwardRef } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { Agency } from './models/agency.model';
import { AgenciesService } from './agencies.service';
import { AgenciesController } from './agencies.controller';

import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [SequelizeModule.forFeature([Agency]), forwardRef(() => AuthModule)],
  controllers: [AgenciesController],
  providers: [AgenciesService],
  exports: [AgenciesService],
})
export class AgenciesModule {}
