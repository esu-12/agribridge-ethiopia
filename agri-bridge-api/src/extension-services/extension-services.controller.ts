import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateExtensionRequestDto } from './dto/create-extension-request.dto';
import { RespondExtensionRequestDto } from './dto/respond-extension-request.dto';
import { ExtensionServicesService } from './extension-services.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
  };
}

@Controller('extension-services/requests')
export class ExtensionServicesController {
  constructor(
    private readonly extensionServicesService: ExtensionServicesService,
  ) {}

  @Post()
  @Roles(UserRole.FARMER)
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateExtensionRequestDto,
  ) {
    return this.extensionServicesService.create(req.user.id, dto);
  }

  @Get('my')
  @Roles(UserRole.FARMER)
  findMyRequests(@Req() req: AuthenticatedRequest) {
    return this.extensionServicesService.findMyRequests(req.user.id);
  }

  @Get()
  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
  )
  findAll() {
    return this.extensionServicesService.findAll();
  }

  @Patch(':id/assign')
  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  assignToSelf(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.extensionServicesService.assignToSelf(req.user.id, id);
  }

  @Patch(':id/respond')
  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  respond(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: RespondExtensionRequestDto,
  ) {
    return this.extensionServicesService.respond(
      req.user.id,
      id,
      dto,
    );
  }

  @Patch(':id/close')
  @Roles(UserRole.FARMER)
  closeByFarmer(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.extensionServicesService.closeByFarmer(
      req.user.id,
      id,
    );
  }
}
