import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import type { ChatMessage, CompletionResult } from './openai.provider';

@Injectable()
export class AnthropicProvider {
  private readonly client: Anthropic;
  private readonly logger = new Logger(AnthropicProvider.name);
  private readonly defaultModel: string;
  private readonly defaultTemperature: number;
  private readonly maxTokens: number;

  constructor(private readonly config: ConfigService) {
    this.client = new Anthropic({
      apiKey: config.get<string>('ai.anthropicApiKey'),
      timeout: 30_000,
      maxRetries: 2,
    });
    this.defaultModel = config.get<string>('ai.claudeModel', 'claude-opus-4-7');
    this.defaultTemperature = config.get<number>('ai.temperature', 0.7);
    this.maxTokens = config.get<number>('ai.maxTokens', 2000);
  }

  async chat(
    messages: ChatMessage[],
    systemPrompt?: string,
    model?: string,
    temperature?: number,
    maxTokens?: number,
  ): Promise<CompletionResult> {
    const start = Date.now();

    const anthropicMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    const systemContent = systemPrompt ?? messages.find((m) => m.role === 'system')?.content;

    try {
      const response = await this.client.messages.create({
        model: model ?? this.defaultModel,
        max_tokens: maxTokens ?? this.maxTokens,
        temperature: temperature ?? this.defaultTemperature,
        ...(systemContent && { system: systemContent }),
        messages: anthropicMessages,
      });

      const content = response.content[0];
      if (!content || content.type !== 'text') throw new Error('Empty response from Anthropic');

      this.logger.debug(`Anthropic ${response.model} +${Date.now() - start}ms`);

      return {
        content: content.text,
        model: response.model,
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      };
    } catch (error) {
      if (error instanceof Anthropic.APIError) {
        this.logger.error(`Anthropic API error ${error.status}: ${error.message}`);
        throw new Error(`AI service error: ${error.message}`);
      }
      throw error;
    }
  }
}
