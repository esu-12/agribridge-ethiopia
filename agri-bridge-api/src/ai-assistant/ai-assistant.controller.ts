
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { AskAiAssistantDto } from './dto/ask-ai-assistant.dto/ask-ai-assistant.dto';
import { AiAssistantService } from './ai-assistant.service';

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    roles: UserRole[];
  };
};

@ApiTags('AI Assistant')
@ApiBearerAuth('JWT-auth')
@Roles(UserRole.FARMER)
@Controller('ai-assistant')
export class AiAssistantController {
  constructor(
    private readonly aiAssistantService: AiAssistantService,
  ) {}

  @Post('ask')
  @ApiOperation({
    summary: 'Ask the agricultural AI assistant',
    description:
      'Allows an authenticated farmer to ask agricultural questions and receive AI-assisted guidance. Supports English, Amharic, Afaan Oromo, and Tigrinya.',
  })
  @ApiResponse({
    status: 201,
    description: 'AI assistant response generated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid question or request data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only farmers can use the AI assistant.',
  })
  askQuestion(
    @Req() req: AuthenticatedRequest,
    @Body() dto: AskAiAssistantDto,
  ) {
    return this.aiAssistantService.askQuestion(req.user.id, dto);
  }

  @Get('conversations')
  @ApiOperation({
    summary: 'Get my AI conversations',
    description:
      'Retrieves the authenticated farmer’s AI assistant conversation history.',
  })
  @ApiResponse({
    status: 200,
    description: 'AI conversations retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only farmers can access AI conversations.',
  })
  findMyConversations(@Req() req: AuthenticatedRequest) {
    return this.aiAssistantService.findMyConversations(req.user.id);
  }

  @Get('conversations/:id')
  @ApiOperation({
    summary: 'Get a specific AI conversation',
    description:
      'Retrieves a conversation belonging to the authenticated farmer.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID of the AI conversation.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'AI conversation retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only farmers can access AI conversations.',
  })
  @ApiResponse({
    status: 404,
    description: 'AI conversation not found or not accessible.',
  })
  findMyConversation(
    @Req() req: AuthenticatedRequest,
    @Param('id') conversationId: string,
  ) {
    return this.aiAssistantService.findMyConversation(
      req.user.id,
      conversationId,
    );
  }
}
