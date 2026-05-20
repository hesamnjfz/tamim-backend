import { Injectable } from '@nestjs/common';
import { ContractStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { PaginationQueryDto } from './dto/pagination-query.dto';

function utcDayKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function startOfUtcDay(d: Date): Date {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

function addUtcDays(d: Date, days: number): Date {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + days);
  return x;
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  /** آمار کارت‌های داشبورد */
  async getSummary() {
    const now = new Date();
    const thirtyDaysAgo = addUtcDays(startOfUtcDay(now), -30);

    const [
      totalUsers,
      totalContracts,
      completedContractsAmountAggregate,
      activeContractsCount,
      suspendedContractsCount,
      recentActivitiesCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.contract.count(),
      this.prisma.contract.aggregate({
        where: { status: ContractStatus.COMPLETED },
        _sum: { amount: true },
      }),
      this.prisma.contract.count({
        where: { status: ContractStatus.ACTIVE },
      }),
      this.prisma.contract.count({
        where: { status: ContractStatus.SUSPENDED },
      }),
      this.prisma.activityLog.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
    ]);

    const totalSalesAmount =
      completedContractsAmountAggregate._sum.amount?.toString() ?? '0';

    return {
      totalUsers,
      totalContracts,
      totalSalesAmount,
      pendingContractsCount: activeContractsCount,
      canceledContractsCount: suspendedContractsCount,
      /** برای ویجت «فعالیت اخیر» مشابه تیکت‌ها تا تعریف موجودیت جدا */
      activityLogsLast30Days: recentActivitiesCount,
    };
  }

  /** تعداد قراردادهای ثبت‌شده در هر روز (۷ روز اخیر به وقت UTC) */
  async getContractsTrendLast7Days() {
    const end = new Date();
    const endDay = startOfUtcDay(end);
    const startDay = addUtcDays(endDay, -6);

    const contracts = await this.prisma.contract.findMany({
      where: {
        createdAt: {
          gte: startDay,
          lt: addUtcDays(endDay, 1),
        },
      },
      select: { createdAt: true },
    });

    const counts = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      counts.set(utcDayKey(addUtcDays(startDay, i)), 0);
    }
    for (const c of contracts) {
      const k = utcDayKey(c.createdAt);
      if (counts.has(k)) {
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    }

    const series = Array.from(counts.entries()).map(([date, count]) => ({
      date,
      count,
    }));

    return {
      days: 7,
      series,
    };
  }

  async getActivitiesPaginated(query: PaginationQueryDto) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const [total, items] = await Promise.all([
      this.prisma.activityLog.count(),
      this.prisma.activityLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          actor: {
            select: { id: true, name: true, mobile: true, role: true },
          },
        },
      }),
    ]);

    return {
      items: items.map((row) => ({
        id: row.id,
        action: row.action,
        description: row.description,
        metadata: row.metadata,
        createdAt: row.createdAt.toISOString(),
        actor: row.actor,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 0,
      },
    };
  }
}
