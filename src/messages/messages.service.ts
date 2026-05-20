import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// برای حل موقت مشکل لایو انوم‌ها تا زمان جنریت شدن کامل
export type SendGroupMessageInput = {
  title: string;
  content: string;
  target: any; // تغییر موقت به any برای رد شدن از ارور تایپ اسکریپت
  type: any;
};

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async sendGroupMessage(dto: SendGroupMessageInput) {
    // استفاده از کلاینت برای ذخیره پیام
    const groupMessage = await (this.prisma as any).groupMessage.create({
      data: {
        title: dto.title,
        content: dto.content,
        target: dto.target,
        type: dto.type,
      },
    });

    const recipients = await this.resolveRecipients(dto.target);

    const notifications = await this.createNotificationsForRecipients(
      recipients,
      dto,
      groupMessage.id,
    );

    return {
      groupMessage,
      recipients,
      notifications,
    };
  }

  private async createNotificationsForRecipients(
    recipients: { id: string }[],
    dto: SendGroupMessageInput,
    groupMessageId: string,
  ) {
    if (
      dto.type !== 'NOTIFICATION' &&
      dto.type !== 'BOTH'
    ) {
      return [];
    }

    if (recipients.length === 0) {
      return [];
    }

    const notifications = [];

    for (const recipient of recipients) {
      const notification = await (this.prisma as any).notification.create({
        data: {
          userId: recipient.id,
          title: dto.title,
          message: dto.content,
          type: 'GROUP_MESSAGE',
          link: `/messages/${groupMessageId}`,
          isRead: false,
        },
      });
      notifications.push(notification);
    }

    return notifications;
  }

  private async resolveRecipients(target: string) {
    if (target === 'ADMINS') {
      return await this.prisma.user.findMany({
        where: { role: 'ADMIN' as any },
        orderBy: { id: 'desc' },
      });
    } else if (target === 'USERS') {
      return await this.prisma.user.findMany({
        where: { role: 'USER' as any },
        orderBy: { id: 'desc' },
      });
    } else {
      return await this.prisma.user.findMany({
        orderBy: { id: 'desc' },
      });
    }
  }
}