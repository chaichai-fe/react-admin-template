import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { ok, fail } from '../utils/response.js';

const roles = new Hono();

roles.use('/*', authMiddleware);

function formatDate(d: Date): string {
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

async function getRoleWithPermissions(roleId: number) {
  const [role] = await db.select().from(schema.roles).where(eq(schema.roles.id, roleId)).limit(1);

  if (!role) return null;

  const rps = await db
    .select({ code: schema.permissions.code })
    .from(schema.rolePermissions)
    .innerJoin(schema.permissions, eq(schema.rolePermissions.permissionId, schema.permissions.id))
    .where(eq(schema.rolePermissions.roleId, roleId));

  return {
    id: String(role.id),
    name: role.name,
    code: role.code,
    description: role.description,
    permissions: rps.map((r) => r.code),
    createdAt: formatDate(role.createdAt),
  };
}

roles.get('/', async (c) => {
  const allRoles = await db.select().from(schema.roles);
  const result = await Promise.all(allRoles.map((r) => getRoleWithPermissions(r.id)));
  return ok(c, result.filter(Boolean));
});

roles.post('/', async (c) => {
  const body = await c.req.json<{
    name: string;
    code: string;
    description: string;
    permissions: string[];
  }>();

  const existing = await db
    .select({ id: schema.roles.id })
    .from(schema.roles)
    .where(eq(schema.roles.code, body.code))
    .limit(1);

  if (existing.length > 0) {
    return fail(c, 400, '角色编码已存在');
  }

  const now = new Date();
  const [result] = await db
    .insert(schema.roles)
    .values({
      name: body.name,
      code: body.code,
      description: body.description,
      createdAt: now,
    })
    .$returningId();

  if (body.permissions?.length) {
    await syncRolePermissions(result.id, body.permissions);
  }

  const role = await getRoleWithPermissions(result.id);
  return ok(c, role);
});

roles.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json<{
    name?: string;
    description?: string;
    permissions?: string[];
  }>();

  const [existing] = await db.select().from(schema.roles).where(eq(schema.roles.id, id)).limit(1);

  if (!existing) {
    return fail(c, 404, '角色不存在');
  }

  const updateData: Record<string, unknown> = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.description !== undefined) updateData.description = body.description;

  if (Object.keys(updateData).length > 0) {
    await db.update(schema.roles).set(updateData).where(eq(schema.roles.id, id));
  }

  if (body.permissions) {
    await syncRolePermissions(id, body.permissions);
  }

  const role = await getRoleWithPermissions(id);
  return ok(c, role);
});

roles.delete('/:id', async (c) => {
  const id = Number(c.req.param('id'));

  const [existing] = await db
    .select({ id: schema.roles.id })
    .from(schema.roles)
    .where(eq(schema.roles.id, id))
    .limit(1);

  if (!existing) {
    return fail(c, 404, '角色不存在');
  }

  await db.delete(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, id));
  await db.delete(schema.roleMenus).where(eq(schema.roleMenus.roleId, id));
  await db.delete(schema.roles).where(eq(schema.roles.id, id));
  return ok(c, null, '删除成功');
});

async function syncRolePermissions(roleId: number, permissionCodes: string[]) {
  await db.delete(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, roleId));

  if (permissionCodes.length === 0) return;

  const allPerms = await db.select().from(schema.permissions);
  const permMap = new Map(allPerms.map((p) => [p.code, p.id]));

  const values = permissionCodes
    .map((code) => {
      const permId = permMap.get(code);
      return permId ? { roleId, permissionId: permId } : null;
    })
    .filter((v): v is { roleId: number; permissionId: number } => v !== null);

  if (values.length > 0) {
    await db.insert(schema.rolePermissions).values(values);
  }
}

export default roles;
