import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.supportTicket.findMany({
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        subject: true,
        status: true,
        priority: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            mobile: true,
          },
        },
      },
    });
  }
}
