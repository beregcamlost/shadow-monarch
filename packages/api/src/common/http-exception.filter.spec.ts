import { ArgumentsHost, HttpException } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

const makeHost = (reply: { status: jest.Mock; send: jest.Mock }): ArgumentsHost =>
  ({
    switchToHttp: () => ({ getResponse: () => reply }),
  }) as unknown as ArgumentsHost;

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let reply: { status: jest.Mock; send: jest.Mock };

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    reply = { status: jest.fn().mockReturnThis(), send: jest.fn() };
  });

  it('formats string response', () => {
    filter.catch(new HttpException('Not found', 404), makeHost(reply));
    expect(reply.status).toHaveBeenCalledWith(404);
    expect(reply.send).toHaveBeenCalledWith({
      success: false,
      error: { statusCode: 404, message: 'Not found' },
      timestamp: expect.any(String),
    });
  });

  it('formats object response — extracts message field', () => {
    filter.catch(
      new HttpException({ message: 'Validation failed', error: 'Bad Request' }, 400),
      makeHost(reply),
    );
    expect(reply.status).toHaveBeenCalledWith(400);
    const sent = reply.send.mock.calls[0][0];
    expect(sent.success).toBe(false);
    expect(sent.error.statusCode).toBe(400);
    expect(sent.error.message).toBe('Validation failed');
  });

  it('uses exception.message when object response has no message field', () => {
    const exception = new HttpException({ detail: 'x' } as any, 500);
    filter.catch(exception, makeHost(reply));
    const sent = reply.send.mock.calls[0][0];
    expect(sent.error.message).toBe(exception.message);
  });

  it('timestamp is a valid ISO string', () => {
    filter.catch(new HttpException('Error', 400), makeHost(reply));
    const sent = reply.send.mock.calls[0][0];
    expect(typeof sent.timestamp).toBe('string');
    expect(new Date(sent.timestamp).toISOString()).toBe(sent.timestamp);
  });
});
