import { registerAs } from '@nestjs/config';

export default registerAs('ai', () => ({
  provider: (process.env.AI_PROVIDER ?? 'openai') as 'openai' | 'anthropic',
  openaiApiKey: process.env.OPENAI_API_KEY ?? '',
  openaiModel: process.env.OPENAI_MODEL ?? 'gpt-4o',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  claudeModel: process.env.CLAUDE_MODEL ?? 'claude-opus-4-7',
  temperature: parseFloat(process.env.AI_TEMPERATURE ?? '0.7'),
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS ?? '2000', 10),
  maxContextMessages: parseInt(process.env.AI_MAX_CONTEXT_MESSAGES ?? '20', 10),
}));
