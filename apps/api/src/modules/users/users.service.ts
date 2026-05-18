import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { User, UserRole, UserStatus } from '@prisma/client';
import { UsersRepository } from './users.repository';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFiltersDto } from './dto/user-filters.dto';
import crypto from 'crypto';

interface FindOrCreateParams {
  telegramId: string;
  firstName: string;
  lastName?: string;
  username?: string;
  referralCode?: string;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly repo: UsersRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findOrCreate(params: FindOrCreateParams): Promise<{ user: User; isNewUser: boolean }> {
    const existing = await this.repo.findByTelegramId(params.telegramId);
    if (existing) {
      const user = await this.repo.update(existing.id, {
        firstName: params.firstName,
        lastName: params.lastName,
        username: params.username,
        lastActiveAt: new Date(),
      });
      return { user, isNewUser: false };
    }

    let referredById: string | undefined;
    if (params.referralCode) {
      const referrer = await this.repo.findByReferralCode(params.referralCode);
      if (referrer) referredById = referrer.id;
    }

    const user = await this.repo.create({
      telegramId: params.telegramId,
      firstName: params.firstName,
      lastName: params.lastName,
      username: params.username,
      referralCode: this.generateReferralCode(),
      ...(referredById ? { referredBy: { connect: { id: referredById } } } : {}),
      subscription: {
        create: {
          planId: 'FREE',
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
    });

    if (referredById) {
      await this.prisma.referral.create({
        data: {
          referrerId: referredById,
          referredId: user.id,
        },
      });
    }

    return { user, isNewUser: true };
  }

  async findById(id: string): Promise<User> {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async findByTelegramId(telegramId: string): Promise<User | null> {
    return this.repo.findByTelegramId(telegramId);
  }

  async findAll(filters: UserFiltersDto) {
    const { page = 1, limit = 20, search, role, status, isPremium } = filters;
    const skip = (page - 1) * limit;

    const where = {
      ...(role && { role: role as UserRole }),
      ...(status && { status: status as UserStatus }),
      ...(isPremium !== undefined && { isPremium }),
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
          { username: { contains: search, mode: 'insensitive' as const } },
          { telegramId: { contains: search } },
        ],
      }),
    };

    const [data, total] = await this.repo.findMany(where, { createdAt: 'desc' }, skip, limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.findById(id);
    return this.repo.update(id, dto);
  }

  async ban(userId: string, adminId: string, reason: string, expiresAt?: Date): Promise<User> {
    const user = await this.findById(userId);
    if (user.role === UserRole.SUPER_ADMIN) {
      throw new BadRequestException('Cannot ban super admin');
    }

    const [updatedUser] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { status: UserStatus.BANNED },
      }),
      this.prisma.banRecord.create({
        data: { userId, bannedById: adminId, reason, expiresAt, isActive: true },
      }),
    ]);

    return updatedUser;
  }

  async unban(userId: string): Promise<User> {
    await this.prisma.banRecord.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    return this.repo.update(userId, { status: UserStatus.ACTIVE });
  }

  async softDelete(id: string): Promise<void> {
    await this.findById(id);
    await this.repo.delete(id);
  }

  async syncFromBot(params: FindOrCreateParams & { locale?: string; currency?: string }): Promise<{ user: User; isNewUser: boolean }> {
    return this.findOrCreate(params);
  }

  private generateReferralCode(): string {
    return crypto.randomBytes(4).toString('hex').toUpperCase();
  }
}
