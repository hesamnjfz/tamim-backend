import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'توکن رفرشٔ صادر‌شده از verify-otp' })
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}
