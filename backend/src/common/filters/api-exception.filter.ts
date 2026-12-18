import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorBody {
  code: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
}

const statusCodes: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'PAYLOAD_TOO_LARGE',
  [HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMITED',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'NOT_READY',
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const path = request.originalUrl.split('?')[0] ?? request.path;
    const statusCode = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const code = statusCodes[statusCode] ?? 'INTERNAL_ERROR';
    const message = statusCode >= 500
      ? statusCode === HttpStatus.SERVICE_UNAVAILABLE ? 'Service unavailable' : 'Internal server error'
      : exception instanceof HttpException
        ? exception.message
        : 'Request failed';

    if (statusCode >= 500) {
      this.logger.error('HTTP request failed', {
        statusCode,
        code,
        method: request.method,
        path,
      });
    }

    const body: ErrorBody = {
      code,
      message,
      statusCode,
      timestamp: new Date().toISOString(),
      path,
    };
    response.status(statusCode).json(body);
  }
}
