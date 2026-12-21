import {
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { GeminiAiProvider } from './gemini-ai.provider';
import { AssistantLanguage } from '../../dto/ask-ai-assistant.dto/ask-ai-assistant.dto';

describe('GeminiAiProvider', () => {
  let provider: GeminiAiProvider;
  let configService: ConfigService;
  let fetchSpy: jest.SpyInstance;

  const apiKey = 'test-gemini-api-key';
  const model = 'gemini-3.8-flash';

  const config = {
    GEMINI_API_KEY: apiKey,
    GEMINI_MODEL: model,
    GEMINI_TIMEOUT_MS: 20000,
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

    provider = new GeminiAiProvider(configService);
    fetchSpy = jest.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should generate a successful Gemini response', async () => {
    fetchSpy.mockResolvedValue(
      new Response(
        JSON.stringify({
          modelVersion: model,
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: 'Improve soil fertility and manage irrigation.',
                  },
                ],
              },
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
      provider: 'gemini',
      model,
      isSimulated: false,
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  it('should reject requests when the API key is missing', async () => {
    configService = {
      get: jest.fn((key: string) =>
        key === 'GEMINI_API_KEY'
          ? undefined
          : config[key as keyof typeof config],
      ),
    } as unknown as ConfigService;

    provider = new GeminiAiProvider(configService);

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('should handle unsuccessful Gemini HTTP responses', async () => {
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

  it('should reject empty Gemini responses', async () => {
    fetchSpy.mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [],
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


  it('should retry a temporary 503 response and then succeed', async () => {
    jest.useFakeTimers();

    fetchSpy
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              message: 'Model is experiencing high demand.',
            },
          }),
          { status: 503 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            modelVersion: model,
            candidates: [
              {
                content: {
                  parts: [{ text: 'Gemini recovered successfully.' }],
                },
              },
            ],
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        ),
      );

    try {
      const resultPromise = provider.generateResponse(request);

      await jest.advanceTimersByTimeAsync(1000);

      await expect(resultPromise).resolves.toMatchObject({
        answer: 'Gemini recovered successfully.',
        provider: 'gemini',
        isSimulated: false,
      });

      expect(fetchSpy).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });

  it('should not retry permanent HTTP 400 errors', async () => {
    fetchSpy.mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { message: 'Invalid request.' },
        }),
        { status: 400 },
      ),
    );

    await expect(
      provider.generateResponse(request),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

});
