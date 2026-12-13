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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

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

@ApiTags('Extension Services')
@ApiBearerAuth('JWT-auth')
@Controller('extension-services/requests')
export class ExtensionServicesController {
  constructor(
    private readonly extensionServicesService: ExtensionServicesService,
  ) {}

  @Post()
  @Roles(UserRole.FARMER)
  @ApiOperation({
    summary: 'Create an extension service request',
    description: 'Allows a farmer to request agricultural advice or extension support.',
  })
  @ApiResponse({
    status: 201,
    description: 'Extension request successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid extension request data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can create extension requests.',
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateExtensionRequestDto,
  ) {
    return this.extensionServicesService.create(req.user.id, dto);
  }

  @Get('my')
  @Roles(UserRole.FARMER)
  @ApiOperation({
    summary: 'Get my extension requests',
    description: 'Returns extension service requests submitted by the authenticated farmer.',
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer extension requests retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers can access this endpoint.',
  })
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
  @ApiOperation({
    summary: 'Get all extension requests',
    description: 'Allows agricultural experts, extension workers, and administrators to retrieve extension service requests.',
  })
  @ApiResponse({
    status: 200,
    description: 'Extension requests retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions to access extension requests.',
  })
  findAll() {
    return this.extensionServicesService.findAll();
  }

  @Patch(':id/assign')
  @Roles(
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  @ApiOperation({
    summary: 'Assign an extension request to yourself',
    description: 'Allows an agricultural expert or extension worker to assign an extension request to themselves.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique extension request ID.',
    example: 'request-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Extension request successfully assigned.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only agricultural experts and extension workers can assign requests.',
  })
  @ApiResponse({
    status: 404,
    description: 'Extension request not found.',
  })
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
  @ApiOperation({
    summary: 'Respond to an extension request',
    description: 'Allows an assigned agricultural expert or extension worker to update the request status and provide an expert response.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique extension request ID.',
    example: 'request-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Extension request response submitted successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid response data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only agricultural experts and extension workers can respond.',
  })
  @ApiResponse({
    status: 404,
    description: 'Extension request not found.',
  })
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
  @ApiOperation({
    summary: 'Close an extension request',
    description: 'Allows a farmer to close their extension service request.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique extension request ID.',
    example: 'request-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Extension request closed successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only the farmer who owns the request can close it.',
  })
  @ApiResponse({
    status: 404,
    description: 'Extension request not found.',
  })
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
