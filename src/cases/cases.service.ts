import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

export type CreateCaseInput = {
  title: string;
};

@Injectable()
export class CasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createCase({ title }: CreateCaseInput) {
    const legalCase = await this.prisma.legalCase.create({
      data: { title },
    });

    await this.notificationsService.create({
      title: 'پرونده حقوقی جدید ثبت شد',
      message: `پرونده جدیدی با عنوان ${legalCase.title} ثبت شد`,
      type: 'LEGAL_CASE',
      link: `/admin/cases/${legalCase.id}`,
    });

    return legalCase;
  }
}
