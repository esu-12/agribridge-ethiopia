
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

interface OpenAiResponse {
  model?: string;
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
}

@Injectable()
export class OpenAiProvider implements AiProvider {
  private readonly logger = new Logger(OpenAiProvider.name);

  constructor(
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    request: AiProviderRequest,
  ): Promise<AiProviderResponse> {
    const apiKey =
      this.configService.get<string>('OPENAI_API_KEY');

    const model =
      this.configService.get<string>('OPENAI_MODEL') ??
      'gpt-6-luna';

    const timeoutMs =
      this.configService.get<number>('OPENAI_TIMEOUT_MS') ??
      20000;

    if (!apiKey) {
      this.logger.error('OpenAI API key is not configured.');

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

    try {
      const response = await fetch(
        'https://api.openai.com/v1/responses',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            instructions: [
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
            input,
          }),
          signal: AbortSignal.timeout(timeoutMs),
        },
      );

      if (!response.ok) {
        this.logger.error(
          `OpenAI request failed with HTTP status ${response.status}.`,
        );

        throw new Error('OpenAI returned an unsuccessful response.');
      }

      const data =
        (await response.json()) as OpenAiResponse;

      const answer = (data.output ?? [])
        .flatMap((item) => item.content ?? [])
        .filter((item) => item.type === 'output_text')
        .map((item) => item.text ?? '')
        .join('\n')
        .trim();

      if (!answer) {
        throw new Error('OpenAI returned an empty response.');
      }

      return {
        answer,
        provider: 'openai',
        model: data.model ?? model,
        isSimulated: false,
      };
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      if (
        error instanceof Error &&
        error.name === 'TimeoutError'
      ) {
        this.logger.warn(
          `OpenAI request timed out after ${timeoutMs}ms.`,
        );
      } else {
        this.logger.error(
          'OpenAI request failed. Check provider availability and configuration.',
        );
      }

      throw new ServiceUnavailableException(
        'The AI assistant is temporarily unavailable. Please try again later.',
      );
    }
  }
}
