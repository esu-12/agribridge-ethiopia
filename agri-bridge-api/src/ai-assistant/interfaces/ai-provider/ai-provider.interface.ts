
import { AssistantLanguage } from '../../dto/ask-ai-assistant.dto/ask-ai-assistant.dto';

export const AI_PROVIDER = Symbol('AI_PROVIDER');

export interface AiProviderRequest {
  question: string;
  language: AssistantLanguage;
  cropName?: string;
  region?: string;
  additionalContext?: string;
}

export interface AiProviderResponse {
  answer: string;
  provider: string;
  model: string;
  isSimulated: boolean;
}

export interface AiProvider {
  generateResponse(
    request: AiProviderRequest,
  ): Promise<AiProviderResponse>;
}
