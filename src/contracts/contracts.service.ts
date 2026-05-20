import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateContractDto } from './dto/create-contract.dto';
import type { UpdateContractDto } from './dto/update-contract.dto';

const userIncludeSelect = {
  id: true,
  name: true,
  mobile: true,
} as const;

@Injectable()
export class ContractsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateContractDto) {
    await this.ensureUserExists(dto.userId);

    const data = {
      contractNumber: dto.contractNumber,
      title: dto.title,
      amount: dto.amount,
      startDate: new Date(dto.startDate),
      user: { connect: { id: dto.userId } },
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.endDate ? { endDate: new Date(dto.endDate) } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    } as Prisma.ContractCreateInput;

    try {
      const contract = await this.prisma.contract.create({
        data,
        include: { user: { select: userIncludeSelect } },
      });

      await this.prisma.notification.create({
        data: {
          title: 'ثبت قرارداد جدید',
          message: `قرارداد جدیدی با عنوان "${contract.title}" و شماره ${contract.contractNumber} در سیستم ثبت شد.`,
          type: 'CONTRACT_NEW',
          link: '/admin/contracts',
          isRead: false,
        },
      });

      return contract;
    } catch (e) {
      this.rethrowPrismaUniqueViolation(e);
      throw e;
    }
  }

  async findAll() {
    const orderBy = {
      createdAt: 'desc',
    } as Prisma.ContractOrderByWithRelationInput;

    return this.prisma.contract.findMany({
      orderBy,
      include: {
        user: {
          select: userIncludeSelect,
        },
      },
    });
  }

  async findOne(id: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: {
        user: {
          select: userIncludeSelect,
        },
      },
    });

    if (!contract) {
      throw new NotFoundException(`قرارداد با شناسه "${id}" یافت نشد`);
    }

    return contract;
  }

  async update(id: string, dto: UpdateContractDto) {
    await this.ensureContractExists(id);

    if (dto.userId !== undefined) {
      await this.ensureUserExists(dto.userId);
    }

    const data = this.buildContractUpdateData(dto);
    if (Object.keys(data).length === 0) {
      return this.findOne(id);
    }

    try {
      return await this.prisma.contract.update({
        where: { id },
        data,
        include: {
          user: {
            select: userIncludeSelect,
          },
        },
      });
    } catch (e) {
      this.rethrowPrismaUniqueViolation(e);
      throw e;
    }
  }

  async remove(id: string) {
    await this.ensureContractExists(id);

    return this.prisma.contract.delete({
      where: { id },
    });
  }

  private buildContractUpdateData(
    dto: UpdateContractDto,
  ): Prisma.ContractUpdateInput {
    const patch: Record<string, unknown> = {};

    if (dto.contractNumber !== undefined) {
      patch.contractNumber = dto.contractNumber;
    }
    if (dto.title !== undefined) {
      patch.title = dto.title;
    }
    if (dto.description !== undefined) {
      patch.description = dto.description;
    }
    if (dto.amount !== undefined) {
      patch.amount = dto.amount;
    }
    if (dto.status !== undefined) {
      patch.status = dto.status;
    }
    if (dto.startDate !== undefined) {
      patch.startDate = new Date(dto.startDate);
    }
    if (dto.endDate !== undefined) {
      patch.endDate = dto.endDate ? new Date(dto.endDate) : null;
    }
    if (dto.userId !== undefined) {
      patch.user = { connect: { id: dto.userId } };
    }

    return patch as Prisma.ContractUpdateInput;
  }

  private async ensureContractExists(id: string): Promise<void> {
    const exists = await this.prisma.contract.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`قرارداد با شناسه "${id}" یافت نشد`);
    }
  }

  private async ensureUserExists(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException(`کاربر با شناسه "${userId}" یافت نشد`);
    }
  }

  private rethrowPrismaUniqueViolation(e: unknown): void {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      throw new ConflictException(
        'این شمارهٔ قرارداد قبلاً ثبت شده است یا مغایرت یکتا بودن داده وجود دارد.',
      );
    }
  }
}
