import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

import { AiAssistantService } from './ai-assistant.service';
import {
  AiProvider,
} from './interfaces/ai-provider/ai-provider.interface';
import {
  AssistantLanguage,
} from './dto/ask-ai-assistant.dto/ask-ai-assistant.dto';
import {
  AiConversation,
} from './entities/ai-conversation.entity/ai-conversation.entity';

describe('AiAssistantService', () => {
  let service: AiAssistantService;
  let generateResponse: jest.Mock;
  let aiProvider: jest.Mocked<AiProvider>;
  let conversationRepository: jest.Mocked<
    Pick<Repository<AiConversation>, 'create' | 'save' | 'find' | 'findOne'>
  >;

  const userId = 'user-123';
  const conversationId = 'conversation-123';
  const createdAt = new Date('2026-12-14T10:00:00.000Z');

  const aiResponse = {
    answer: 'Improve soil fertility and manage irrigation.',
    provider: 'mock',
    model: 'development-mock-v1',
    isSimulated: true,
  };

  const savedConversation = {
    id: conversationId,
    userId,
    question: 'How can I improve maize growth?',
    answer: aiResponse.answer,
    language: AssistantLanguage.ENGLISH,
    provider: aiResponse.provider,
    model: aiResponse.model,
    isSimulated: true,
    createdAt,
  } as AiConversation;

  beforeEach(() => {
    generateResponse = jest.fn().mockResolvedValue(aiResponse);
    aiProvider = { generateResponse };

    conversationRepository = {
      create: jest.fn().mockReturnValue(savedConversation),
      save: jest.fn().mockResolvedValue(savedConversation),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    service = new AiAssistantService(
      aiProvider,
      conversationRepository as unknown as Repository<AiConversation>,
    );
  });

  describe('askQuestion', () => {
    it('should generate and save an AI conversation', async () => {
      const dto = {
        question: 'How can I improve maize growth?',
        language: AssistantLanguage.ENGLISH,
        cropName: 'Maize',
        region: 'Oromia',
        additionalContext: 'Rainfall has been low.',
      };

      await expect(
        service.askQuestion(userId, dto),
      ).resolves.toEqual({
        id: conversationId,
        answer: aiResponse.answer,
        language: AssistantLanguage.ENGLISH,
        provider: aiResponse.provider,
        model: aiResponse.model,
        isSimulated: true,
        createdAt,
      });

      expect(generateResponse).toHaveBeenCalledWith({
        question: dto.question,
        language: AssistantLanguage.ENGLISH,
        cropName: dto.cropName,
        region: dto.region,
        additionalContext: dto.additionalContext,
      });

      expect(conversationRepository.create).toHaveBeenCalledWith({
        userId,
        question: dto.question,
        answer: aiResponse.answer,
        language: AssistantLanguage.ENGLISH,
        provider: aiResponse.provider,
        model: aiResponse.model,
        isSimulated: true,
      });

      expect(conversationRepository.save).toHaveBeenCalledWith(
        savedConversation,
      );
    });

    it('should default to English when language is omitted', async () => {
      await service.askQuestion(userId, {
        question: 'How can I improve soil fertility?',
      });

      expect(generateResponse).toHaveBeenCalledWith(
        expect.objectContaining({
          language: AssistantLanguage.ENGLISH,
        }),
      );
    });

    it('should not save a conversation when AI generation fails', async () => {
      generateResponse.mockRejectedValue(
        new Error('AI provider unavailable'),
      );

      await expect(
        service.askQuestion(userId, {
          question: 'How can I improve maize growth?',
        }),
      ).rejects.toThrow('AI provider unavailable');

      expect(conversationRepository.create).not.toHaveBeenCalled();
      expect(conversationRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findMyConversations', () => {
    it('should return conversations belonging to the user', async () => {
      conversationRepository.find.mockResolvedValue([
        savedConversation,
      ]);

      await expect(
        service.findMyConversations(userId),
      ).resolves.toEqual([savedConversation]);

      expect(conversationRepository.find).toHaveBeenCalledWith({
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
    });
  });

  describe('findMyConversation', () => {
    it('should return a conversation belonging to the user', async () => {
      conversationRepository.findOne.mockResolvedValue(
        savedConversation,
      );

      await expect(
        service.findMyConversation(userId, conversationId),
      ).resolves.toEqual(savedConversation);

      expect(conversationRepository.findOne).toHaveBeenCalledWith({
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
    });

    it('should throw NotFoundException when the conversation is not found', async () => {
      conversationRepository.findOne.mockResolvedValue(null);

      await expect(
        service.findMyConversation(userId, conversationId),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
