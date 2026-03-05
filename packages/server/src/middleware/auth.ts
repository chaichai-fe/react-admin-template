import type { Context, Next } from 'hono';
import { verifyToken, type JwtPayload } from '../utils/jwt.js';
import { fail } from '../utils/response.js';

declare module 'hono' {
  interface ContextVariableMap {
    jwtPayload: JwtPayload;
  }
}

export async function authMiddleware(c: Context, next: Next) {
  const authorization = c.req.header('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return fail(c, 401, '未登录');
  }

  const token = authorization.slice(7);
  try {
    const payload = await verifyToken(token);
    c.set('jwtPayload', payload);
    await next();
  } catch {
    return fail(c, 401, '登录已过期');
  }
}
