import {
  Body,
  Controller,
  Delete,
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

import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateAgriculturalInputDto } from './dto/create-agricultural-input.dto';
import { UpdateAgriculturalInputDto } from './dto/update-agricultural-input.dto';
import { UpdateAgriculturalInputStatusDto } from './dto/update-agricultural-input-status.dto';
import { AgriculturalInputsService } from './agricultural-inputs.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@ApiTags('Agricultural Inputs')
@Controller('agricultural-inputs')
export class AgriculturalInputsController {
  constructor(
    private readonly agriculturalInputsService: AgriculturalInputsService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Get all agricultural input listings',
    description: 'Publicly retrieves available agricultural input listings.',
  })
  @ApiResponse({
    status: 200,
    description: 'Agricultural input listings retrieved successfully.',
  })
  findAll() {
    return this.agriculturalInputsService.findAll();
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Get('my')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get my agricultural input listings',
    description: 'Returns agricultural input listings created by the authenticated farmer or cooperative.',
  })
  @ApiResponse({
    status: 200,
    description: 'User agricultural input listings retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers and cooperatives can access this endpoint.',
  })
  findMyListings(@Req() req: AuthenticatedRequest) {
    return this.agriculturalInputsService.findMyListings(req.user.id);
  }

  @Public()
  @Get(':id')
  @ApiOperation({
    summary: 'Get an agricultural input by ID',
    description: 'Publicly retrieves the details of a specific agricultural input listing.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique agricultural input listing ID.',
    example: 'input-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Agricultural input retrieved successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Agricultural input listing not found.',
  })
  findById(@Param('id') id: string) {
    return this.agriculturalInputsService.findById(id);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Create an agricultural input listing',
    description: 'Allows farmers and cooperatives to list agricultural inputs for other users.',
  })
  @ApiResponse({
    status: 201,
    description: 'Agricultural input listing created successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid agricultural input data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only farmers and cooperatives can create listings.',
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateAgriculturalInputDto,
  ) {
    return this.agriculturalInputsService.create(req.user.id, dto);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update an agricultural input listing',
    description: 'Allows the listing owner to update agricultural input details.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique agricultural input listing ID.',
    example: 'input-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Agricultural input listing updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid agricultural input data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only authorized farmers and cooperatives can update listings.',
  })
  @ApiResponse({
    status: 404,
    description: 'Agricultural input listing not found.',
  })
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateAgriculturalInputDto,
  ) {
    return this.agriculturalInputsService.update(req.user.id, id, dto);
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Patch(':id/status')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update agricultural input listing status',
    description: 'Allows the listing owner to change the status of an agricultural input listing.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique agricultural input listing ID.',
    example: 'input-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Agricultural input listing status updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid listing status.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only authorized farmers and cooperatives can update listing status.',
  })
  @ApiResponse({
    status: 404,
    description: 'Agricultural input listing not found.',
  })
  updateStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateAgriculturalInputStatusDto,
  ) {
    return this.agriculturalInputsService.updateStatus(
      req.user.id,
      id,
      dto,
    );
  }

  @Roles(UserRole.FARMER, UserRole.COOPERATIVE)
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Delete an agricultural input listing',
    description: 'Allows the listing owner to delete their agricultural input listing.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique agricultural input listing ID.',
    example: 'input-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Agricultural input listing deleted successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Only authorized farmers and cooperatives can delete listings.',
  })
  @ApiResponse({
    status: 404,
    description: 'Agricultural input listing not found.',
  })
  remove(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.agriculturalInputsService.remove(req.user.id, id);
  }
}
