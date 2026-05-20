import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type CreateNotificationInput = {
  title: string;
  message: string;
  type: string;
  link?: string;
};

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  create({ title, message, type, link }: CreateNotificationInput) {
    return this.prisma.notification.create({
      data: { title, message, type, link },
    });
  }

  sendMockNotification() {
    return this.create({
      title: 'پرونده تستی جدید',
      message: 'یک پرونده تستی برای آزمایش اعلان‌ها ثبت شد.',
      type: 'case',
      link: '/admin/cases/test-id',
    });
  }

  findAll() {
    return this.prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  getUnreadCount() {
    return this.prisma.notification.count({
      where: { isRead: false },
    });
  }

  markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  markAllAsRead() {
    return this.prisma.notification.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
  }
}
