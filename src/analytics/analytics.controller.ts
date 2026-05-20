import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import {

  ApiBearerAuth,

  ApiOperation,

  ApiTags,

} from '@nestjs/swagger';

import { UserRole } from '@prisma/client';

import { AtGuard } from '../auth/guards/at.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

import { AnalyticsService } from './analytics.service';

import { PaginationQueryDto } from './dto/pagination-query.dto';



@ApiTags('analytics')

@ApiBearerAuth('access-token')

@Controller('analytics')

@UseGuards(AtGuard, RolesGuard)

@Roles(UserRole.ADMIN)

export class AnalyticsController {

  constructor(private readonly analyticsService: AnalyticsService) {}



  @Get('summary')

  @ApiOperation({

    summary: 'آمار خلاصه داشبورد',

    description:

      'فروش کل (مجموع قراردادهای پرداخت‌شده)، تعداد کاربران، قراردادها و شاخص‌های مرتبط',

  })

  getSummary() {

    return this.analyticsService.getSummary();

  }



  @Get('contracts/chart')

  @ApiOperation({

    summary: 'روند ثبت قراردادها',

    description: 'تعداد قرارداد ثبت‌شده در هر روز برای ۷ روز اخیر',

  })

  getContractsChart() {

    return this.analyticsService.getContractsTrendLast7Days();

  }



  @Get('activities')

  @ApiOperation({

    summary: 'آخرین فعالیت‌های سیستم',

    description: 'لاگ فعالیت‌ها با صفحه‌بندی',

  })

  getActivities(@Query() query: PaginationQueryDto) {

    return this.analyticsService.getActivitiesPaginated(query);

  }

}

