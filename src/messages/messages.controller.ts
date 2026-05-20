import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SendGroupMessageDto } from './dto/send-group-message.dto';
import { MessagesService } from './messages.service';

@ApiTags('messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('send-group')
  @ApiOperation({ summary: 'ارسال پیام گروهی (آرشیو + لیست گیرندگان)' })
  sendGroup(@Body() dto: SendGroupMessageDto) {
    return this.messagesService.sendGroupMessage(dto);
  }
}
