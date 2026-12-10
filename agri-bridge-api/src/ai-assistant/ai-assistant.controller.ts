
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
} from '@nestjs/common';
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

@Controller('ai-assistant')
@Roles(UserRole.FARMER)
export class AiAssistantController {
  constructor(
    private readonly aiAssistantService: AiAssistantService,
  ) {}

  @Post('ask')
  askQuestion(
    @Req() req: AuthenticatedRequest,
    @Body() dto: AskAiAssistantDto,
  ) {
    return this.aiAssistantService.askQuestion(req.user.id, dto);
  }

  @Get('conversations')
  findMyConversations(@Req() req: AuthenticatedRequest) {
    return this.aiAssistantService.findMyConversations(req.user.id);
  }

  @Get('conversations/:id')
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
