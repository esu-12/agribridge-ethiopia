import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  AiProvider,
  AiProviderRequest,
  AiProviderResponse,
} from '../../interfaces/ai-provider/ai-provider.interface';

interface GeminiResponse {
  modelVersion?: string;
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

interface GeminiErrorResponse {
  error?: {
    message?: string;
    status?: string;
  };
}

@Injectable()
export class GeminiAiProvider implements AiProvider {
  private readonly logger = new Logger(GeminiAiProvider.name);

  private readonly maxAttempts = 3;
  private readonly retryableStatuses = new Set([
    429,
    500,
    502,
    503,
    504,
  ]);

  constructor(
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    request: AiProviderRequest,
  ): Promise<AiProviderResponse> {
    const apiKey =
      this.configService.get<string>('GEMINI_API_KEY');

    const model =
      this.configService.get<string>('GEMINI_MODEL') ??
      'gemini-3.8-flash';

    const timeoutMs =
      this.configService.get<number>('GEMINI_TIMEOUT_MS') ??
      20000;

    if (!apiKey) {
      this.logger.error('Gemini API key is not configured.');

      throw new ServiceUnavailableException(
        'AI assistant is not configured. Please try again later.',
      );
    }

    const input = [
      `Farmer's question: ${request.question}`,
      `Language: ${request.language}`,
      `Crop: ${request.cropName ?? 'Not specified'}`,
      `Region: ${request.region ?? 'Not specified'}`,
      `Additional context: ${request.additionalContext ?? 'None'}`,
    ].join('\n');

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    try {
      const response = await this.fetchWithRetry(
        url,
        {
          method: 'POST',
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{
                text: [
                  'You are an agricultural information assistant for AgriBridge Ethiopia.',
                  'Help farmers understand general agricultural topics.',
                  'Respond in the requested language.',
                  'Use clear, practical, accessible language.',
                  'Do not claim certainty when information is incomplete.',
                  'Do not invent local weather, market prices, or agricultural data.',
                  'Do not provide definitive diagnoses of crop diseases.',
                  'Recommend a qualified agricultural expert or extension worker for serious crop disease, pesticide use, or potential crop loss.',
                  'Explain that your response is informational and is not a substitute for professional agricultural advice.',
                ].join(' '),
              }],
            },
            contents: [{
              role: 'user',
              parts: [{ text: input }],
            }],
            generationConfig: {
              temperature: 0.4,
            },
          }),
        },
        timeoutMs,
      );

      const data = (await response.json()) as GeminiResponse;

      const answer = (data.candidates ?? [])
        .flatMap((candidate) => candidate.content?.parts ?? [])
        .map((part) => part.text ?? '')
        .join('\n')
        .trim();

      if (!answer) {
        throw new Error('Gemini returned an empty response.');
      }

      return {
        answer,
        provider: 'gemini',
        model: data.modelVersion ?? model,
        isSimulated: false,
      };
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      if (error instanceof Error && error.name === 'TimeoutError') {
        this.logger.warn(
          `Gemini request timed out after ${timeoutMs}ms per attempt.`,
        );
      } else {
        this.logger.error(
          'Gemini request failed. Check provider availability and configuration.',
        );
      }

      throw new ServiceUnavailableException(
        'The AI assistant is temporarily unavailable. Please try again later.',
      );
    }
  }

  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    timeoutMs: number,
  ): Promise<Response> {
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (response.ok) {
        return response;
      }

      const errorData = await response.clone()
        .json()
        .catch(() => null) as GeminiErrorResponse | null;

      const errorMessage =
        errorData?.error?.message ??
        'No additional error details provided.';

      this.logger.error(
        `Gemini request failed with HTTP status ${response.status}: ${errorMessage}`,
      );

      const canRetry =
        this.retryableStatuses.has(response.status) &&
        attempt < this.maxAttempts;

      if (!canRetry) {
        throw new Error(
          `Gemini request failed with HTTP status ${response.status}.`,
        );
      }

      const retryAfter = response.headers.get('retry-after');
      const delayMs = this.getRetryDelay(attempt, retryAfter);

      this.logger.warn(
        `Retrying Gemini request (${attempt + 1}/${this.maxAttempts}) in ${delayMs}ms.`,
      );

      await new Promise<void>((resolve) => {
        setTimeout(resolve, delayMs);
      });
    }

    throw new Error('Gemini request failed after all retry attempts.');
  }

  private getRetryDelay(
    attempt: number,
    retryAfter: string | null,
  ): number {
    const defaultDelay = attempt * 1000;
    const maximumDelay = 10000;

    if (!retryAfter) {
      return defaultDelay;
    }

    const seconds = Number(retryAfter);

    const retryAfterMs = Number.isFinite(seconds)
      ? seconds * 1000
      : Date.parse(retryAfter) - Date.now();

    if (!Number.isFinite(retryAfterMs) || retryAfterMs <= 0) {
      return defaultDelay;
    }

    return Math.min(retryAfterMs, maximumDelay);
  }
}
