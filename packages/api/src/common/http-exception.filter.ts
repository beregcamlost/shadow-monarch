import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reply = ctx.getResponse<any>();
    const statusCode = exception.getStatus();
    const response = exception.getResponse();
    const message =
      typeof response === 'string'
        ? response
        : ((response as Record<string, unknown>).message as string) ??
          exception.message;

    reply.status(statusCode).send({
      success: false,
      error: { statusCode, message },
      timestamp: new Date().toISOString(),
    });
  }
}
