import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'علی محمدی', description: 'نام کاربر' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: '09121234567', description: 'شماره موبایل' })
  @IsString()
  @IsNotEmpty()
  mobile!: string;

  @ApiProperty({ enum: UserRole, example: UserRole.USER })
  @IsEnum(UserRole)
  role!: UserRole;
}
