import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { joinedAt: 'desc' },
      select: {
        id: true,
        name: true,
        mobile: true,
        role: true,
        joinedAt: true,
      },
    });
  }

  async createUser(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { mobile: dto.mobile },
    });

    if (existing) {
      throw new ConflictException('این شماره موبایل قبلاً ثبت شده است');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        mobile: dto.mobile,
        role: dto.role,
      },
    });

    const actorId = await this.resolveAdminActorId();

    await this.prisma.activityLog.create({
      data: {
        action: 'USER_CREATED',
        description: `کاربر جدید با نام ${user.name} و شماره ${user.mobile} توسط ادمین ایجاد شد`,
        metadata: {
          userId: user.id,
          name: user.name,
          mobile: user.mobile,
          role: user.role,
        },
        actorId,
      },
    });

    await this.prisma.notification.create({
      data: {
        title: 'کاربر جدید',
        message: 'کاربر جدید به سیستم اضافه شد',
        type: 'USER_NEW',
        link: '/users',
        isRead: false,
      },
    });

    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        mobile: true,
        role: true,
        joinedAt: true,
      },
    });

    if (!existing) {
      throw new NotFoundException(`کاربر با شناسه "${id}" یافت نشد`);
    }

    if (
      dto.mobile !== undefined &&
      dto.mobile.trim() !== existing.mobile
    ) {
      const taken = await this.prisma.user.findUnique({
        where: { mobile: dto.mobile.trim() },
        select: { id: true },
      });
      if (taken && taken.id !== id) {
        throw new ConflictException('این شماره موبایل قبلاً ثبت شده است');
      }
    }

    const data: {
      name?: string;
      mobile?: string;
      role?: UserRole;
    } = {};

    if (dto.name !== undefined) {
      data.name = dto.name.trim();
    }
    if (dto.mobile !== undefined) {
      data.mobile = dto.mobile.trim();
    }
    if (dto.role !== undefined) {
      data.role = dto.role;
    }

    if (Object.keys(data).length === 0) {
      return existing;
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        mobile: true,
        role: true,
        joinedAt: true,
      },
    });
  }

  async removeUser(id: string) {
    const exists = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`کاربر با شناسه "${id}" یافت نشد`);
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { id };
  }

  private async resolveAdminActorId(): Promise<string | undefined> {
    const admin = await this.prisma.user.findFirst({
      where: { role: UserRole.ADMIN },
      orderBy: { joinedAt: 'asc' },
      select: { id: true },
    });
    return admin?.id;
  }
}
