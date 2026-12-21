import { apiGet, apiPost } from "./api.service";
import type {
  AskAssistantInput,
  AssistantAnswer,
  AiConversation,
} from "@/types/ai-assistant";

export const askAssistant = (input: AskAssistantInput) =>
  apiPost<AssistantAnswer>("/ai-assistant/ask", input);

export const getAiConversations = () =>
  apiGet<AiConversation[]>("/ai-assistant/conversations");

export const getAiConversation = (id: string) =>
  apiGet<AiConversation>(`/ai-assistant/conversations/${id}`);
