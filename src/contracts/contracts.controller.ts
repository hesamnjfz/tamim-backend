import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';

@ApiTags('contracts')
@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  /** ثبت قرارداد جدید */
  @Post()
  @ApiOperation({ summary: 'ثبت قرارداد جدید' })
  create(@Body() dto: CreateContractDto) {
    return this.contractsService.create(dto);
  }

  /** لیست تمام قراردادها */
  @Get()
  @ApiOperation({ summary: 'لیست قراردادها' })
  findAll() {
    return this.contractsService.findAll();
  }

  /** جزئیات یک قرارداد بر اساس شناسه */
  @Get(':id')
  @ApiOperation({ summary: 'جزئیات یک قرارداد' })
  findOne(@Param('id') id: string) {
    return this.contractsService.findOne(id);
  }

  /** ویرایش قرارداد */
  @Patch(':id')
  @ApiOperation({ summary: 'به‌روزرسانی قرارداد' })
  update(@Param('id') id: string, @Body() dto: UpdateContractDto) {
    return this.contractsService.update(id, dto);
  }

  /** حذف قرارداد */
  @Delete(':id')
  @ApiOperation({ summary: 'حذف قرارداد' })
  remove(@Param('id') id: string) {
    return this.contractsService.remove(id);
  }
}
