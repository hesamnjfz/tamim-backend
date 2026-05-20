import { Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'دریافت تمام اعلان‌ها (جدیدترین اول)' })
  findAll() {
    return this.notificationsService.findAll();
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'تعداد اعلان‌های خوانده‌نشده' })
  getUnreadCount() {
    return this.notificationsService.getUnreadCount();
  }

  @Post('test')
  @ApiOperation({ summary: 'ثبت اعلان تستی (فقط برای توسعه)' })
  sendMockNotification() {
    return this.notificationsService.sendMockNotification();
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'علامت‌گذاری همه اعلان‌ها به‌عنوان خوانده‌شده' })
  markAllAsRead() {
    return this.notificationsService.markAllAsRead();
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'علامت‌گذاری یک اعلان به‌عنوان خوانده‌شده' })
  markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }
}
