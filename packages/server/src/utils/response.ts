import type { Context } from 'hono';

export function ok<T>(c: Context, data: T, message = 'success') {
  return c.json({ code: 0, data, message });
}

export function fail(c: Context, code: number, message: string) {
  return c.json({ code, data: null, message });
}
