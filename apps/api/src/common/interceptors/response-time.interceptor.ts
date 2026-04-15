import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class ResponseTimeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const startedAt = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startedAt;
        const log = {
          level: 'info',
          message: 'http_request',
          method: request.method,
          path: request.url,
          durationMs: duration,
          timestamp: new Date().toISOString()
        };
        // eslint-disable-next-line no-console
        console.log(JSON.stringify(log));
      })
    );
  }
}
