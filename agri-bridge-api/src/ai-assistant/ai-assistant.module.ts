
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AiAssistantService } from './ai-assistant.service';
import { AiAssistantController } from './ai-assistant.controller';
import { MockAiProvider } from './providers/mock-ai.provider/mock-ai.provider';
import { OpenAiProvider } from './providers/openai-ai.provider/openai-ai.provider';
import { AiConversation } from './entities/ai-conversation.entity/ai-conversation.entity';
import {
  AI_PROVIDER,
  AiProvider,
} from './interfaces/ai-provider/ai-provider.interface';

@Module({
  imports: [
    TypeOrmModule.forFeature([AiConversation]),
  ],
  providers: [
    AiAssistantService,
    MockAiProvider,
    OpenAiProvider,
    {
      provide: AI_PROVIDER,
      useFactory: (
        configService: ConfigService,
        mockProvider: MockAiProvider,
        openAiProvider: OpenAiProvider,
      ): AiProvider => {
        const provider =
          configService.get<string>('AI_PROVIDER') ?? 'mock';

        if (provider === 'openai') {
          return openAiProvider;
        }

        return mockProvider;
      },
      inject: [
        ConfigService,
        MockAiProvider,
        OpenAiProvider,
      ],
    },
  ],
  controllers: [AiAssistantController],
})
export class AiAssistantModule {}
