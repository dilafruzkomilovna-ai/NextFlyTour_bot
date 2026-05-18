import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_OPTIONS',
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        url: config.get<string>('REDIS_URL', 'redis://localhost:6379'),
        password: config.get<string>('REDIS_PASSWORD') || undefined,
        lazyConnect: true,
        retryStrategy: (times: number) => Math.min(times * 100, 3000),
      }),
    },
    RedisService,
  ],
  exports: [RedisService],
})
export class RedisModule {}
