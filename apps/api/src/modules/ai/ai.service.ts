import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
  Logger,
} from '@nestjs/common';
const TooManyRequestsException = (msg: string) => new HttpException(msg, HttpStatus.TOO_MANY_REQUESTS);
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { OpenAiProvider } from './providers/openai.provider';
import { AnthropicProvider } from './providers/anthropic.provider';
import type { ChatMessage } from './providers/openai.provider';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly provider: string;
  private readonly maxContextMessages: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly openai: OpenAiProvider,
    private readonly anthropic: AnthropicProvider,
    private readonly config: ConfigService,
  ) {
    this.provider = config.get<string>('ai.provider', 'openai');
    this.maxContextMessages = config.get<number>('ai.maxContextMessages', 20);
  }

  async chat(userId: string, userMessage: string, conversationId?: string) {
    await this.checkRateLimit(userId);

    let conversation = conversationId
      ? await this.prisma.aiConversation.findFirst({ where: { id: conversationId, userId } })
      : null;

    if (!conversation) {
      conversation = await this.prisma.aiConversation.create({
        data: {
          userId,
          provider: this.provider as 'openai' | 'anthropic',
          model: this.provider === 'openai'
            ? this.config.get<string>('ai.openaiModel', 'gpt-4o')
            : this.config.get<string>('ai.claudeModel', 'claude-opus-4-7'),
        },
      });
    }

    const history = await this.prisma.aiMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      take: this.maxContextMessages,
    });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `Siz NextFly - O'zbekistonning yetakchi tur agentligining AI yordamchisisiz. Foydalanuvchilarga sayohat bo'yicha maslahat bering. Doimo do'stona va professional bo'ling.`,
      },
      ...history.map((m) => ({ role: m.role as ChatMessage['role'], content: m.content })),
      { role: 'user', content: userMessage },
    ];

    const result = this.provider === 'openai'
      ? await this.openai.chat(messages, conversation.model)
      : await this.anthropic.chat(messages, undefined, conversation.model);

    // Store both messages
    await this.prisma.$transaction([
      this.prisma.aiMessage.create({
        data: { conversationId: conversation.id, role: 'user', content: userMessage },
      }),
      this.prisma.aiMessage.create({
        data: {
          conversationId: conversation.id,
          role: 'assistant',
          content: result.content,
          tokenCount: result.completionTokens,
        },
      }),
      this.prisma.aiConversation.update({
        where: { id: conversation.id },
        data: {
          totalTokens: { increment: result.totalTokens },
          promptTokens: { increment: result.promptTokens },
          completionTokens: { increment: result.completionTokens },
        },
      }),
    ]);

    await this.trackUsage(userId, result.promptTokens, result.completionTokens, result.model);
    await this.incrementRateLimit(userId);

    return {
      conversationId: conversation.id,
      message: result.content,
      usage: {
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        totalTokens: result.totalTokens,
      },
    };
  }

  async getConversation(userId: string, conversationId: string) {
    const conversation = await this.prisma.aiConversation.findFirst({
      where: { id: conversationId, userId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!conversation) throw new NotFoundException('Conversation not found');
    return conversation;
  }

  async getUserConversations(userId: string) {
    return this.prisma.aiConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      select: { id: true, title: true, provider: true, model: true, totalTokens: true, createdAt: true, updatedAt: true },
    });
  }

  async deleteConversation(userId: string, conversationId: string): Promise<void> {
    await this.prisma.aiConversation.deleteMany({ where: { id: conversationId, userId } });
  }

  private async checkRateLimit(userId: string): Promise<void> {
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
      include: { plan: true },
    });

    const limit = sub?.plan.aiMessagesPerDay ?? 10;
    if (limit === -1) return; // unlimited

    const key = `ai:ratelimit:${userId}:${new Date().toISOString().slice(0, 10)}`;
    const count = await this.redis.get<number>(key) ?? 0;

    if (count >= limit) {
      throw TooManyRequestsException(
        `Daily AI message limit reached (${limit}). Upgrade your subscription for more.`,
      );
    }
  }

  private async incrementRateLimit(userId: string): Promise<void> {
    const key = `ai:ratelimit:${userId}:${new Date().toISOString().slice(0, 10)}`;
    const count = await this.redis.incr(key);
    if (count === 1) {
      await this.redis.expire(key, 86_400);
    }
  }

  private async trackUsage(userId: string, promptTokens: number, completionTokens: number, model: string): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const providerEnum = this.provider as 'openai' | 'anthropic';

    await this.prisma.aiUsageLog.upsert({
      where: { userId_date_provider_model: { userId, date: today, provider: providerEnum, model } },
      update: {
        promptTokens: { increment: promptTokens },
        completionTokens: { increment: completionTokens },
        totalTokens: { increment: promptTokens + completionTokens },
        requestCount: { increment: 1 },
      },
      create: {
        userId,
        date: today,
        provider: providerEnum,
        model,
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens,
        requestCount: 1,
      },
    });
  }
}
