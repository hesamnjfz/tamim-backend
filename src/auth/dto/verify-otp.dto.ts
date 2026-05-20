import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({ example: '09123456789' })
  @IsString()
  @IsNotEmpty()
  mobile!: string;

  @ApiProperty({ example: '12345' })
  @IsString()
  @Length(5, 5, { message: 'کد باید دقیقاً ۵ رقم باشد' })
  code!: string;
}
