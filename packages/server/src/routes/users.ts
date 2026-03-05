import { Hono } from 'hono';
import { eq, count } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db, schema } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { ok, fail } from '../utils/response.js';

const users = new Hono();

users.use('/*', authMiddleware);

function formatDate(d: Date): string {
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

users.get('/', async (c) => {
  const page = Number(c.req.query('page') || '1');
  const pageSize = Number(c.req.query('pageSize') || '10');
  const offset = (page - 1) * pageSize;

  const [totalResult] = await db.select({ value: count() }).from(schema.users);
  const total = totalResult.value;

  const list = await db
    .select({
      id: schema.users.id,
      username: schema.users.username,
      nickname: schema.users.nickname,
      email: schema.users.email,
      role: schema.users.roleCode,
      status: schema.users.status,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .limit(pageSize)
    .offset(offset);

  return ok(c, {
    list: list.map((u) => ({
      ...u,
      id: String(u.id),
      createdAt: formatDate(u.createdAt),
    })),
    total,
  });
});

users.post('/', async (c) => {
  const body = await c.req.json<{
    username: string;
    nickname: string;
    email: string;
    password: string;
    role: string;
  }>();

  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.username, body.username))
    .limit(1);

  if (existing.length > 0) {
    return fail(c, 400, '用户名已存在');
  }

  const hashedPassword = await bcrypt.hash(body.password || '123456', 10);
  const now = new Date();

  const [result] = await db
    .insert(schema.users)
    .values({
      username: body.username,
      nickname: body.nickname,
      email: body.email,
      password: hashedPassword,
      roleCode: body.role,
      createdAt: now,
    })
    .$returningId();

  return ok(c, {
    id: String(result.id),
    username: body.username,
    nickname: body.nickname,
    email: body.email,
    role: body.role,
    status: 'active' as const,
    createdAt: formatDate(now),
  });
});

users.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json<{
    nickname?: string;
    email?: string;
    role?: string;
    status?: 'active' | 'disabled';
  }>();

  const [existing] = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);

  if (!existing) {
    return fail(c, 404, '用户不存在');
  }

  const updateData: Record<string, unknown> = {};
  if (body.nickname !== undefined) updateData.nickname = body.nickname;
  if (body.email !== undefined) updateData.email = body.email;
  if (body.role !== undefined) updateData.roleCode = body.role;
  if (body.status !== undefined) updateData.status = body.status;

  if (Object.keys(updateData).length > 0) {
    await db.update(schema.users).set(updateData).where(eq(schema.users.id, id));
  }

  const [updated] = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);

  return ok(c, {
    id: String(updated.id),
    username: updated.username,
    nickname: updated.nickname,
    email: updated.email,
    role: updated.roleCode,
    status: updated.status,
    createdAt: formatDate(updated.createdAt),
  });
});

users.delete('/:id', async (c) => {
  const id = Number(c.req.param('id'));

  const [existing] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1);

  if (!existing) {
    return fail(c, 404, '用户不存在');
  }

  await db.delete(schema.users).where(eq(schema.users.id, id));
  return ok(c, null, '删除成功');
});

export default users;
