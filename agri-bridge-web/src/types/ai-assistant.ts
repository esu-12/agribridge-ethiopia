export type AssistantLanguage =
  | "ENGLISH"
  | "AMHARIC"
  | "AFAAN_OROMO"
  | "TIGRINYA";

export interface AskAssistantInput {
  question: string;
  language?: AssistantLanguage;
  cropName?: string;
  region?: string;
  additionalContext?: string;
}

export interface AssistantAnswer {
  id: string;
  answer: string;
  language: AssistantLanguage;
  provider: string;
  model: string;
  isSimulated: boolean;
  createdAt: string;
}

export interface AiConversation {
  id: string;
  title?: string;
  createdAt: string;
  updatedAt?: string;
}
