import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { PrismaService } from '../../modules/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BotOrJwtGuard extends AuthGuard('jwt') {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    super();
  }

  override async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<Record<string, any>>();
    const botKey = req.headers['x-bot-api-key'];
    const userId = req.headers['x-user-id'];
    const expectedKey = this.config.get<string>('app.botApiKey') ?? process.env['BOT_API_KEY'] ?? 'internal-bot-secret';

    if (botKey && botKey === expectedKey && userId) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new UnauthorizedException('User not found');
      req['user'] = user;
      return true;
    }

    return super.canActivate(context) as Promise<boolean>;
  }

  override handleRequest<TUser>(err: Error | null, user: TUser) {
    if (err || !user) throw err ?? new UnauthorizedException('Invalid or expired token');
    return user;
  }
}
