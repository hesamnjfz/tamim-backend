import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContractStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateContractDto {
  @ApiProperty({ example: 'CNT-1404-001', description: 'شماره یکتای قرارداد' })
  @IsString()
  @IsNotEmpty()
  contractNumber!: string;

  @ApiProperty({
    example: 'قرارداد پشتیبانی نرم‌افزار',
    description: 'عنوان قرارداد (حداقل ۳ کاراکتر)',
    minLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title!: string;

  @ApiPropertyOptional({ example: 'پشتیبانی و نگهداری سامانه' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 125000000, description: 'مبلغ قرارداد (ریال)، حداقل ۰' })
  @Type(() => Number)
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  amount!: number;

  @ApiProperty({
    example: 'clxxxxxxxxxxxxxxxxxxxxxxxx',
    description: 'شناسهٔ کاربر مالک قرارداد در پایگاه داده',
  })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: '2026-01-01', description: 'تاریخ شروع (ISO 8601)' })
  @IsDateString()
  startDate!: string;

  @ApiPropertyOptional({
    example: '2026-12-31',
    description: 'تاریخ پایان (ISO 8601)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    enum: ContractStatus,
    description: 'وضعیت قرارداد (پیش‌فرض در دیتابیس: ACTIVE)',
  })
  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;
}
