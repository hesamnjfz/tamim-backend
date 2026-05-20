import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/** خروجی یکسان: { status, message, data } — مستندات Swagger مستثنی می‌شوند */
@Injectable()
export class TransformResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{ url?: string }>();
    const url = typeof req.url === 'string' ? req.url : '';
    if (url.includes('/docs')) {
      return next.handle();
    }

    return next.handle().pipe(
      map((payload: unknown) => {
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'status' in payload &&
          'message' in payload &&
          'data' in payload
        ) {
          return payload;
        }
        return {
          status: 'success',
          message: 'عملیات با موفقیت انجام شد',
          data: payload ?? null,
        };
      }),
    );
  }
}
