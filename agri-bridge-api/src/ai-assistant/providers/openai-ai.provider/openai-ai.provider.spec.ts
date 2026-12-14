import {
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { OpenAiProvider } from './openai-ai.provider';
import { AssistantLanguage } from '../../dto/ask-ai-assistant.dto/ask-ai-assistant.dto';

describe('OpenAiProvider', () => {
  let provider: OpenAiProvider;
  let configService: ConfigService;
  let fetchSpy: jest.SpyInstance;

  const apiKey = 'test-openai-api-key';
  const model = 'gpt-6-luna';

  const config = {
    OPENAI_API_KEY: apiKey,
    OPENAI_MODEL: model,
    OPENAI_TIMEOUT_MS: 20000,
  };

  const request = {
    question: 'How can I improve maize growth?',
    language: AssistantLanguage.ENGLISH,
    cropName: 'Maize',
    region: 'Oromia',
    additionalContext: 'Rainfall has been low.',
  };

  beforeEach(() => {
    configService = {
      get: jest.fn(
        (key: string) => config[key as keyof typeof config],
      ),
    } as unknown as ConfigService;

    provider = new OpenAiProvider(configService);
    fetchSpy = jest.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should generate a successful OpenAI response', async () => {
    fetchSpy.mockResolvedValue(
      new Response(
        JSON.stringify({
          model,
          output: [
            {
              type: 'message',
              content: [
                {
                  type: 'output_text',
                  text: 'Improve soil fertility and manage irrigation.',
                },
              ],
            },
          ],
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    await expect(
      provider.generateResponse(request),
    ).resolves.toEqual({
      answer: 'Improve soil fertility and manage irrigation.',
      provider: 'openai',
      model,
      isSimulated: false,
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.openai.com/v1/responses',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  it('should reject requests when the API key is missing', async () => {
    configService = {
      get: jest.fn((key: string) =>
        key === 'OPENAI_API_KEY'
          ? undefined
          : config[key as keyof typeof config],
      ),
    } as unknown as ConfigService;

    provider = new OpenAiProvider(configService);

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('should handle unsuccessful OpenAI HTTP responses', async () => {
    fetchSpy.mockResolvedValue(
      new Response('Unauthorized', {
        status: 401,
      }),
    );

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('should handle provider timeouts', async () => {
    const timeoutError = new Error('Request timed out');
    timeoutError.name = 'TimeoutError';

    fetchSpy.mockRejectedValue(timeoutError);

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('should reject empty OpenAI responses', async () => {
    fetchSpy.mockResolvedValue(
      new Response(
        JSON.stringify({
          model,
          output: [],
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('should handle invalid JSON responses', async () => {
    fetchSpy.mockResolvedValue(
      new Response('invalid-json', {
        status: 200,
      }),
    );

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
