import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of } from 'rxjs';
import { ResponseInterceptor } from './response.interceptor';

describe('ResponseInterceptor', () => {
  let interceptor: ResponseInterceptor;

  beforeEach(() => {
    interceptor = new ResponseInterceptor();
  });

  it('wraps response in { success, data, timestamp }', (done) => {
    const payload = { id: '1', name: 'test' };
    const handler = { handle: () => of(payload) } as CallHandler;
    const ctx = {} as ExecutionContext;

    interceptor.intercept(ctx, handler).subscribe((result: any) => {
      expect(result.success).toBe(true);
      expect(result.data).toBe(payload);
      expect(typeof result.timestamp).toBe('string');
      expect(() => new Date(result.timestamp)).not.toThrow();
      done();
    });
  });

  it('wraps null data', (done) => {
    const handler = { handle: () => of(null) } as CallHandler;
    interceptor.intercept({} as ExecutionContext, handler).subscribe((result: any) => {
      expect(result.success).toBe(true);
      expect(result.data).toBeNull();
      done();
    });
  });

  it('wraps array data', (done) => {
    const arr = [1, 2, 3];
    const handler = { handle: () => of(arr) } as CallHandler;
    interceptor.intercept({} as ExecutionContext, handler).subscribe((result: any) => {
      expect(result.data).toBe(arr);
      done();
    });
  });
});
