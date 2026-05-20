import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

/** همهٔ خطاها با قالب یکسان { status, message, data } */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const resBody = exception.getResponse();

      let message = 'خطایی رخ داد';
      if (typeof resBody === 'string') {
        message = resBody;
      } else if (
        typeof resBody === 'object' &&
        resBody !== null &&
        'message' in resBody
      ) {
        const raw = (resBody as { message: string | string[] }).message;
        message = Array.isArray(raw) ? raw.join('، ') : raw;
      }

      response.status(status).json({
        status: 'error',
        message,
        data: null,
      });
      return;
    }

    const message =
      exception instanceof Error ? exception.message : 'خطای داخلی سرور';

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      status: 'error',
      message,
      data: null,
    });
  }
}
