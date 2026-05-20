import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SendOtpDto {
  @ApiProperty({ example: '09123456789', description: 'شماره موبایل (۰۹…)' })
  @IsString()
  @IsNotEmpty()
  mobile!: string;
}
