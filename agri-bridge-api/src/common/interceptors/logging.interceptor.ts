
import {
  Injectable,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const startedAt = Date.now();
    const method = request.method;
    const url = request.path;

    const requestIdHeader = request.headers['x-request-id'];
    const requestId = Array.isArray(requestIdHeader)
      ? requestIdHeader[0] ?? 'unknown'
      : requestIdHeader ?? 'unknown';

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startedAt;

          this.logger.log(
            `${method} ${url} ${response.statusCode} ${duration}ms requestId=${requestId}`,
          );
        },
        error: (error: unknown) => {
          const duration = Date.now() - startedAt;

          this.logger.error(
            `${method} ${url} failed after ${duration}ms requestId=${requestId}`,
            error instanceof Error ? error.stack : undefined,
          );
        },
      }),
    );
  }
}
