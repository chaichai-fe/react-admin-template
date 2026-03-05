import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db, schema } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { signToken } from '../utils/jwt.js';
import { ok, fail } from '../utils/response.js';

const auth = new Hono();

auth.post('/login', async (c) => {
  const body = await c.req.json<{ username: string; password: string }>();

  if (!body.username || !body.password) {
    return fail(c, 400, '用户名和密码不能为空');
  }

  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.username, body.username))
    .limit(1);

  if (!user) {
    return fail(c, 400, '用户名或密码错误');
  }

  const valid = await bcrypt.compare(body.password, user.password);
  if (!valid) {
    return fail(c, 400, '用户名或密码错误');
  }

  if (user.status === 'disabled') {
    return fail(c, 403, '账号已被禁用');
  }

  const token = await signToken({
    userId: user.id,
    username: user.username,
    roleCode: user.roleCode,
  });

  return ok(c, {
    token,
    userInfo: {
      id: String(user.id),
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.roleCode,
    },
  });
});

auth.use('/userinfo', authMiddleware);
auth.get('/userinfo', async (c) => {
  const { userId } = c.get('jwtPayload');
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);

  if (!user) {
    return fail(c, 401, '用户不存在');
  }

  return ok(c, {
    id: String(user.id),
    username: user.username,
    nickname: user.nickname,
    avatar: user.avatar,
    role: user.roleCode,
  });
});

auth.use('/permissions', authMiddleware);
auth.get('/permissions', async (c) => {
  const { userId } = c.get('jwtPayload');
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);

  if (!user) return fail(c, 401, '用户不存在');

  const [role] = await db
    .select()
    .from(schema.roles)
    .where(eq(schema.roles.code, user.roleCode))
    .limit(1);

  if (!role) return ok(c, []);

  const rps = await db
    .select({ code: schema.permissions.code })
    .from(schema.rolePermissions)
    .innerJoin(schema.permissions, eq(schema.rolePermissions.permissionId, schema.permissions.id))
    .where(eq(schema.rolePermissions.roleId, role.id));

  return ok(
    c,
    rps.map((r) => r.code),
  );
});

auth.use('/menus', authMiddleware);
auth.get('/menus', async (c) => {
  const { userId } = c.get('jwtPayload');
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);

  if (!user) return fail(c, 401, '用户不存在');

  const [role] = await db
    .select()
    .from(schema.roles)
    .where(eq(schema.roles.code, user.roleCode))
    .limit(1);

  if (!role) return ok(c, []);

  const roleMenuRows = await db
    .select({ menuId: schema.roleMenus.menuId })
    .from(schema.roleMenus)
    .where(eq(schema.roleMenus.roleId, role.id));

  const menuIds = roleMenuRows.map((r) => r.menuId);
  if (menuIds.length === 0) return ok(c, []);

  const allMenus = await db.select().from(schema.menus);
  const allowedMenus = allMenus.filter((m) => menuIds.includes(m.id));

  // Build tree
  type MenuNode = {
    key: string;
    label: string;
    icon?: string | null;
    path?: string | null;
    children?: MenuNode[];
  };

  const topLevel: MenuNode[] = [];
  const childrenMap = new Map<number, typeof allowedMenus>();

  for (const menu of allowedMenus) {
    if (menu.parentId) {
      const arr = childrenMap.get(menu.parentId) || [];
      arr.push(menu);
      childrenMap.set(menu.parentId, arr);
    }
  }

  for (const menu of allowedMenus
    .filter((m) => !m.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder)) {
    const children = (childrenMap.get(menu.id) || []).sort((a, b) => a.sortOrder - b.sortOrder);
    const node: MenuNode = {
      key: menu.key,
      label: menu.label,
      icon: menu.icon,
      path: menu.path,
    };
    if (children.length > 0) {
      node.children = children.map((child) => ({
        key: child.key,
        label: child.label,
        icon: child.icon,
        path: child.path,
      }));
    }
    topLevel.push(node);
  }

  return ok(c, topLevel);
});

export default auth;
