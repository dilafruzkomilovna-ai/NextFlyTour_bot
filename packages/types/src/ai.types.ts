export type AiProvider = 'openai' | 'anthropic';

export type AiRole = 'user' | 'assistant' | 'system';

export interface AiMessage {
  role: AiRole;
  content: string;
  timestamp?: Date;
}

export interface AiConversation {
  id: string;
  userId: string;
  messages: AiMessage[];
  provider: AiProvider;
  model: string;
  totalTokens: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AiCompletionRequest {
  messages: AiMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  provider?: AiProvider;
}

export interface AiCompletionResponse {
  content: string;
  model: string;
  provider: AiProvider;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AiPersonality {
  id: string;
  name: string;
  systemPrompt: string;
  temperature: number;
  locale: string;
}

export interface AiUsageStats {
  userId: string;
  date: Date;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  requestCount: number;
  provider: AiProvider;
}
