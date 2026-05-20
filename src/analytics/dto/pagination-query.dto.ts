import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Max, Min, IsOptional } from 'class-validator';

export class PaginationQueryDto {
  @ApiPropertyOptional({
    minimum: 1,
    default: 1,
    description: 'شماره صفحه (حداقل ۱)',
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined || value === '' ? 1 : Number(value),
  )
  @IsInt({ message: 'page باید عدد صحیح باشد' })
  @Min(1, { message: 'page نمی‌تواند کمتر از ۱ باشد' })
  page: number = 1;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 100,
    default: 10,
    description: 'تعداد در هر صفحه (۱ تا ۱۰۰)',
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined || value === '' ? 10 : Number(value),
  )
  @IsInt({ message: 'limit باید عدد صحیح باشد' })
  @Min(1, { message: 'limit نمی‌تواند کمتر از ۱ باشد' })
  @Max(100, { message: 'limit نمی‌تواند بیشتر از ۱۰۰ باشد' })
  limit: number = 10;
}
