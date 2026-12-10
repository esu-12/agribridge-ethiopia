import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AiAssistantService } from './ai-assistant.service';
import { AiAssistantController } from './ai-assistant.controller';
import { MockAiProvider } from './providers/mock-ai.provider/mock-ai.provider';
import { AiConversation } from './entities/ai-conversation.entity/ai-conversation.entity';
import { AI_PROVIDER } from './interfaces/ai-provider/ai-provider.interface';

@Module({
  imports: [
    TypeOrmModule.forFeature([AiConversation]),
  ],
  providers: [
    AiAssistantService,
    {
      provide: AI_PROVIDER,
      useClass: MockAiProvider,
    },
  ],
  controllers: [AiAssistantController],
})
export class AiAssistantModule {}
