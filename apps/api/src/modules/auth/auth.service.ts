import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { RedisService } from '../redis/redis.service';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import crypto from 'crypto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  async loginWithTelegram(dto: TelegramAuthDto, ipAddress?: string, userAgent?: string) {
    this.validateTelegramAuth(dto);

    const { id, first_name, last_name, username } = dto;

    const { user, isNewUser } = await this.users.findOrCreate({
      telegramId: String(id),
      firstName: first_name,
      lastName: last_name,
      username,
    });

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        ipAddress,
        userAgent,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const tokens = await this.generateTokens(user.id, user.telegramId, user.role, session.id);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    return { user, tokens, isNewUser };
  }

  async refreshTokens(refreshToken: string, ipAddress?: string) {
    const secret = this.config.get<string>('jwt.refreshSecret')!;

    let payload: { sub: string; sessionId: string };
    try {
      payload = this.jwt.verify<{ sub: string; sessionId: string }>(refreshToken, { secret });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { token: this.hashToken(refreshToken) },
      include: { user: true },
    });

    if (!tokenRecord || tokenRecord.isRevoked || tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired or revoked');
    }

    // Rotate: revoke old, issue new
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { isRevoked: true },
    });

    const tokens = await this.generateTokens(
      tokenRecord.user.id,
      tokenRecord.user.telegramId,
      tokenRecord.user.role,
      payload.sessionId,
    );

    return tokens;
  }

  async logout(userId: string, sessionId: string) {
    await Promise.all([
      this.prisma.session.deleteMany({ where: { id: sessionId, userId } }),
      this.prisma.refreshToken.updateMany({
        where: { userId, sessionId },
        data: { isRevoked: true },
      }),
      this.redis.del(`user:${userId}:session:${sessionId}`),
    ]);
  }

  async revokeAllSessions(userId: string) {
    await Promise.all([
      this.prisma.session.deleteMany({ where: { userId } }),
      this.prisma.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      }),
      this.redis.deleteByPattern(`user:${userId}:session:*`),
    ]);
  }

  private async generateTokens(userId: string, telegramId: string, role: string, sessionId: string) {
    const jwtSecret = this.config.get<string>('jwt.secret')!;
    const refreshSecret = this.config.get<string>('jwt.refreshSecret')!;
    const expiresIn = this.config.get<string>('jwt.expiresIn', '15m');
    const refreshExpiresIn = this.config.get<string>('jwt.refreshExpiresIn', '7d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync({ sub: userId, telegramId, role, sessionId }, { secret: jwtSecret, expiresIn }),
      this.jwt.signAsync({ sub: userId, sessionId }, { secret: refreshSecret, expiresIn: refreshExpiresIn }),
    ]);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        token: this.hashToken(refreshToken),
        sessionId,
        expiresAt,
      },
    });

    return { accessToken, refreshToken, expiresIn: 900 };
  }

  private validateTelegramAuth(data: TelegramAuthDto): void {
    const botToken = this.config.get<string>('app.telegramBotToken');
    if (!botToken) throw new BadRequestException('Bot token not configured');

    const { hash, ...checkData } = data;

    const dataCheckString = Object.entries(checkData)
      .filter(([, v]) => v !== undefined && v !== null)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');

    const secretKey = crypto.createHash('sha256').update(botToken).digest();
    const computedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (computedHash !== hash) {
      throw new UnauthorizedException('Invalid Telegram auth data');
    }

    // Auth date must be within 24 hours
    const authDate = new Date((data.auth_date as number) * 1000);
    if (Date.now() - authDate.getTime() > 86_400_000) {
      throw new UnauthorizedException('Telegram auth data expired');
    }
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
