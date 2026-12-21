import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { ProfessionalApplication } from './entities/professional-application.entity';
import { ProfessionalApplicationsController } from './professional-applications.controller';
import { ProfessionalApplicationsService } from './professional-applications.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProfessionalApplication, User])],
  controllers: [ProfessionalApplicationsController],
  providers: [ProfessionalApplicationsService],
})
export class ProfessionalApplicationsModule {}
