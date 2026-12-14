
import { MockAiProvider } from './mock-ai.provider';
import { AssistantLanguage } from '../../dto/ask-ai-assistant.dto/ask-ai-assistant.dto';

describe('MockAiProvider', () => {
  let provider: MockAiProvider;

  beforeEach(() => {
    provider = new MockAiProvider();
  });

  it.each([
    AssistantLanguage.ENGLISH,
    AssistantLanguage.AMHARIC,
    AssistantLanguage.AFAAN_OROMO,
    AssistantLanguage.TIGRINYA,
  ])(
    'should generate a simulated response in %s',
    async (language) => {
      const response = await provider.generateResponse({
        question: 'How can I improve maize growth?',
        language,
        cropName: 'Maize',
        region: 'Oromia',
      });

      expect(response.provider).toBe('mock');
      expect(response.model).toBe('development-mock-v1');
      expect(response.isSimulated).toBe(true);
      expect(response.answer).toBeTruthy();
      expect(response.answer).toContain('Maize');
    },
  );

  it('should handle requests without optional crop information', async () => {
    const response = await provider.generateResponse({
      question: 'How can I improve soil fertility?',
      language: AssistantLanguage.ENGLISH,
    });

    expect(response.answer).toContain('your crop');
    expect(response.answer).toContain('your area');
    expect(response.isSimulated).toBe(true);
  });
});
