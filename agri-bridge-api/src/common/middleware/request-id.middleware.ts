
import {
  Injectable,
  type NestMiddleware,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type {
  NextFunction,
  Request,
  Response,
} from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(
    request: Request,
    response: Response,
    next: NextFunction,
  ): void {
    const requestId = randomUUID();

    request.headers['x-request-id'] = requestId;
    response.setHeader('X-Request-ID', requestId);

    next();
  }
}
