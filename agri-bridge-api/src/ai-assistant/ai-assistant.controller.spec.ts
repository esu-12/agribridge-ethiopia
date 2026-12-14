import { AiAssistantController } from './ai-assistant.controller';
import { AiAssistantService } from './ai-assistant.service';
import { AssistantLanguage } from './dto/ask-ai-assistant.dto/ask-ai-assistant.dto';
import { UserRole } from '../users/entities/user.entity';

describe('AiAssistantController', () => {
  let controller: AiAssistantController;
  let aiAssistantService: jest.Mocked<
    Pick<
      AiAssistantService,
      'askQuestion' | 'findMyConversations' | 'findMyConversation'
    >
  >;

  const userId = 'farmer-123';
  const conversationId = 'conversation-123';

  const conversation = {
    id: conversationId,
    answer: 'Improve soil fertility and manage irrigation.',
    language: AssistantLanguage.ENGLISH,
    provider: 'mock',
    model: 'development-mock-v1',
    isSimulated: true,
    createdAt: new Date('2026-12-14T10:00:00.000Z'),
  };

  const authenticatedRequest = {
    user: {
      id: userId,
      roles: [UserRole.FARMER],
    },
  } as never;

  beforeEach(() => {
    aiAssistantService = {
      askQuestion: jest.fn().mockResolvedValue(conversation),
      findMyConversations: jest.fn().mockResolvedValue([conversation]),
      findMyConversation: jest.fn().mockResolvedValue(conversation),
    };

    controller = new AiAssistantController(
      aiAssistantService as unknown as AiAssistantService,
    );
  });

  describe('askQuestion', () => {
    it('should pass the authenticated farmer ID and DTO to the service', async () => {
      const dto = {
        question: 'How can I improve maize growth?',
        language: AssistantLanguage.ENGLISH,
        cropName: 'Maize',
        region: 'Oromia',
      };

      await expect(
        controller.askQuestion(authenticatedRequest, dto),
      ).resolves.toEqual(conversation);

      expect(aiAssistantService.askQuestion).toHaveBeenCalledWith(
        userId,
        dto,
      );
    });
  });

  describe('findMyConversations', () => {
    it('should retrieve conversations for the authenticated farmer', async () => {
      await expect(
        controller.findMyConversations(authenticatedRequest),
      ).resolves.toEqual([conversation]);

      expect(
        aiAssistantService.findMyConversations,
      ).toHaveBeenCalledWith(userId);
    });
  });

  describe('findMyConversation', () => {
    it('should retrieve the requested conversation for the authenticated farmer', async () => {
      await expect(
        controller.findMyConversation(
          authenticatedRequest,
          conversationId,
        ),
      ).resolves.toEqual(conversation);

      expect(
        aiAssistantService.findMyConversation,
      ).toHaveBeenCalledWith(userId, conversationId);
    });

    it('should propagate service errors', async () => {
      aiAssistantService.findMyConversation.mockRejectedValue(
        new Error('AI conversation not found'),
      );

      await expect(
        controller.findMyConversation(
          authenticatedRequest,
          conversationId,
        ),
      ).rejects.toThrow('AI conversation not found');
    });
  });
});
