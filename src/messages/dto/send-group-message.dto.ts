import { ApiProperty } from '@nestjs/swagger';
import { MessageTarget, SendType } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class SendGroupMessageDto {
  @ApiProperty({ example: 'اطلاع‌رسانی تعطیلات', description: 'عنوان پیام' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    example: 'سامانه فردا به‌روزرسانی می‌شود.',
    description: 'متن اصلی پیام',
  })
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiProperty({ enum: MessageTarget, example: MessageTarget.ALL })
  @IsEnum(MessageTarget)
  target!: MessageTarget;

  @ApiProperty({ enum: SendType, example: SendType.NOTIFICATION })
  @IsEnum(SendType)
  type!: SendType;
}
