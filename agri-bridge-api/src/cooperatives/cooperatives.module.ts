
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';
import { Cooperative } from './entities/cooperative.entity';
import { CooperativeMembership } from './entities/cooperative-membership.entity';

import { CooperativesService } from './cooperatives.service';
import { CooperativesController } from './cooperatives.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Cooperative,
      CooperativeMembership,
    ]),
  ],
  providers: [CooperativesService],
  exports: [CooperativesService],
  controllers: [CooperativesController],
})
export class CooperativesModule {}
