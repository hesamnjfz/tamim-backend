import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { CasesService } from './cases.service';

@Module({
  imports: [NotificationsModule],
  providers: [CasesService],
  exports: [CasesService],
})
export class CasesModule {}
