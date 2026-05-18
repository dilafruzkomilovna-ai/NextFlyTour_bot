import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuid } from 'uuid';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('Request');

  use(req: Request & { requestId?: string }, res: Response, next: NextFunction): void {
    req.requestId = uuid();
    res.setHeader('X-Request-ID', req.requestId);
    next();
  }
}
