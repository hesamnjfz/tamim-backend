import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'node:path';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CasesModule } from './cases/cases.module';
import { ContractsModule } from './contracts/contracts.module';
import { UsersModule } from './users/users.module';
import { MessagesModule } from './messages/messages.module';
import { TicketsModule } from './tickets/tickets.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        '.env',
        join(process.cwd(), '.env'),
        join(__dirname, '..', '.env'),
      ],
    }),
    AuthModule,
    PrismaModule,
    NotificationsModule,
    CasesModule,
    ContractsModule,
    UsersModule,
    MessagesModule,
    TicketsModule,
  ],
})
export class AppModule {}