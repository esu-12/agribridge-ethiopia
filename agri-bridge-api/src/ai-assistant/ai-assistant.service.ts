
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Inject } from '@nestjs/common';

import { AI_PROVIDER } from './interfaces/ai-provider/ai-provider.interface';
import type { AiProvider } from './interfaces/ai-provider/ai-provider.interface';
import {
  AskAiAssistantDto,
  AssistantLanguage,
} from './dto/ask-ai-assistant.dto/ask-ai-assistant.dto';
import { AiConversation } from './entities/ai-conversation.entity/ai-conversation.entity';

@Injectable()
export class AiAssistantService {
  constructor(
    @Inject(AI_PROVIDER)
    private readonly aiProvider: AiProvider,

    @InjectRepository(AiConversation)
    private readonly conversationRepository: Repository<AiConversation>,
  ) {}

  async askQuestion(userId: string, dto: AskAiAssistantDto) {
    const language = dto.language ?? AssistantLanguage.ENGLISH;

    const response = await this.aiProvider.generateResponse({
      question: dto.question,
      language,
      cropName: dto.cropName,
      region: dto.region,
      additionalContext: dto.additionalContext,
    });

    const conversation = this.conversationRepository.create({
      userId,
      question: dto.question,
      answer: response.answer,
      language,
      provider: response.provider,
      model: response.model,
      isSimulated: response.isSimulated,
    });

    const savedConversation =
      await this.conversationRepository.save(conversation);

    return {
      id: savedConversation.id,
      answer: savedConversation.answer,
      language: savedConversation.language,
      provider: savedConversation.provider,
      model: savedConversation.model,
      isSimulated: savedConversation.isSimulated,
      createdAt: savedConversation.createdAt,
    };
  }

  async findMyConversations(userId: string) {
    return this.conversationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      select: {
        id: true,
        question: true,
        answer: true,
        language: true,
        provider: true,
        model: true,
        isSimulated: true,
        createdAt: true,
      },
    });
  }

  async findMyConversation(userId: string, conversationId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: {
        id: conversationId,
        userId,
      },
      select: {
        id: true,
        question: true,
        answer: true,
        language: true,
        provider: true,
        model: true,
        isSimulated: true,
        createdAt: true,
      },
    });

    if (!conversation) {
      throw new NotFoundException('AI conversation not found');
    }

    return conversation;
  }
}
