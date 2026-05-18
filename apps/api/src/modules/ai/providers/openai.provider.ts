import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface CompletionResult {
  content: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

@Injectable()
export class OpenAiProvider {
  private readonly client: OpenAI;
  private readonly logger = new Logger(OpenAiProvider.name);
  private readonly defaultModel: string;
  private readonly defaultTemperature: number;
  private readonly maxTokens: number;

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({
      apiKey: config.get<string>('ai.openaiApiKey'),
      timeout: 30_000,
      maxRetries: 2,
    });
    this.defaultModel = config.get<string>('ai.openaiModel', 'gpt-4o');
    this.defaultTemperature = config.get<number>('ai.temperature', 0.7);
    this.maxTokens = config.get<number>('ai.maxTokens', 2000);
  }

  async chat(
    messages: ChatMessage[],
    model?: string,
    temperature?: number,
    maxTokens?: number,
  ): Promise<CompletionResult> {
    const start = Date.now();

    try {
      const response = await this.client.chat.completions.create({
        model: model ?? this.defaultModel,
        messages,
        temperature: temperature ?? this.defaultTemperature,
        max_tokens: maxTokens ?? this.maxTokens,
      });

      const choice = response.choices[0];
      if (!choice?.message?.content) throw new Error('Empty response from OpenAI');

      this.logger.debug(`OpenAI ${response.model} +${Date.now() - start}ms`);

      return {
        content: choice.message.content,
        model: response.model,
        promptTokens: response.usage?.prompt_tokens ?? 0,
        completionTokens: response.usage?.completion_tokens ?? 0,
        totalTokens: response.usage?.total_tokens ?? 0,
      };
    } catch (error) {
      if (error instanceof OpenAI.APIError) {
        this.logger.error(`OpenAI API error ${error.status}: ${error.message}`);
        throw new Error(`AI service error: ${error.message}`);
      }
      throw error;
    }
  }

  async countTokens(text: string): Promise<number> {
    // Rough estimate: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }
}
