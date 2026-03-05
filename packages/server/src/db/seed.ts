import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import * as schema from './schema.js';

const DATABASE_URL =
  process.env.DATABASE_URL || 'mysql://root:casper123456@localhost:3306/react_admin_template';

const ALL_PERMISSIONS = [
  { code: 'dashboard:view', description: '查看仪表盘' },
  { code: 'user:list', description: '查看用户列表' },
  { code: 'user:create', description: '创建用户' },
  { code: 'user:edit', description: '编辑用户' },
  { code: 'user:delete', description: '删除用户' },
  { code: 'role:list', description: '查看角色列表' },
  { code: 'role:create', description: '创建角色' },
  { code: 'role:edit', description: '编辑角色' },
  { code: 'role:delete', description: '删除角色' },
  { code: 'system:menu', description: '查看系统菜单' },
];

const ROLES = [
  {
    name: '超级管理员',
    code: 'super_admin',
    description: '拥有系统所有权限',
    permissions: ALL_PERMISSIONS.map((p) => p.code),
  },
  {
    name: '普通管理员',
    code: 'admin',
    description: '拥有部分管理权限',
    permissions: ['dashboard:view', 'user:list', 'user:edit', 'system:menu'],
  },
  {
    name: '访客',
    code: 'guest',
    description: '仅可查看仪表盘',
    permissions: ['dashboard:view'],
  },
];

const MENUS = [
  {
    key: 'dashboard',
    label: '仪表盘',
    icon: 'DashboardOutlined',
    path: '/dashboard',
    parentKey: null,
    sortOrder: 1,
  },
  {
    key: 'system',
    label: '系统管理',
    icon: 'SafetyOutlined',
    path: null,
    parentKey: null,
    sortOrder: 2,
  },
  {
    key: 'user',
    label: '用户管理',
    icon: 'TeamOutlined',
    path: '/system/user',
    parentKey: 'system',
    sortOrder: 1,
  },
  {
    key: 'role',
    label: '角色管理',
    icon: 'SafetyOutlined',
    path: '/system/role',
    parentKey: 'system',
    sortOrder: 2,
  },
];

const ROLE_MENUS: Record<string, string[]> = {
  super_admin: ['dashboard', 'system', 'user', 'role'],
  admin: ['dashboard', 'system', 'user'],
  guest: ['dashboard'],
};

const USERS = [
  {
    username: 'admin',
    password: 'admin123',
    nickname: '超级管理员',
    email: 'admin@example.com',
    roleCode: 'super_admin',
    createdAt: '2025-01-01',
  },
  {
    username: 'editor',
    password: 'editor123',
    nickname: '普通管理员',
    email: 'editor@example.com',
    roleCode: 'admin',
    createdAt: '2025-02-01',
  },
  {
    username: 'guest',
    password: 'guest123',
    nickname: '访客用户',
    email: 'guest@example.com',
    roleCode: 'guest',
    createdAt: '2025-03-01',
  },
  {
    username: 'user_a',
    password: '123456',
    nickname: '测试用户A',
    email: 'usera@example.com',
    roleCode: 'admin',
    createdAt: '2025-04-01',
  },
  {
    username: 'user_b',
    password: '123456',
    nickname: '测试用户B',
    email: 'userb@example.com',
    roleCode: 'guest',
    createdAt: '2025-05-01',
    status: 'disabled' as const,
  },
];

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { schema, mode: 'default' });

  console.log('Seeding database...');

  // 1. Insert permissions
  console.log('  → permissions');
  for (const perm of ALL_PERMISSIONS) {
    await db
      .insert(schema.permissions)
      .values(perm)
      .onDuplicateKeyUpdate({ set: { description: perm.description } });
  }
  const allPerms = await db.select().from(schema.permissions);
  const permMap = new Map(allPerms.map((p) => [p.code, p.id]));

  // 2. Insert roles
  console.log('  → roles');
  for (const role of ROLES) {
    await db
      .insert(schema.roles)
      .values({
        name: role.name,
        code: role.code,
        description: role.description,
        createdAt: new Date(),
      })
      .onDuplicateKeyUpdate({ set: { name: role.name, description: role.description } });
  }
  const allRoles = await db.select().from(schema.roles);
  const roleMap = new Map(allRoles.map((r) => [r.code, r.id]));

  // 3. Insert role_permissions
  console.log('  → role_permissions');
  await db.delete(schema.rolePermissions);
  for (const role of ROLES) {
    const roleId = roleMap.get(role.code)!;
    for (const permCode of role.permissions) {
      const permId = permMap.get(permCode)!;
      await db.insert(schema.rolePermissions).values({ roleId, permissionId: permId });
    }
  }

  // 4. Insert menus
  console.log('  → menus');
  for (const menu of MENUS) {
    await db
      .insert(schema.menus)
      .values({
        key: menu.key,
        label: menu.label,
        icon: menu.icon,
        path: menu.path,
        parentId: null,
        sortOrder: menu.sortOrder,
      })
      .onDuplicateKeyUpdate({
        set: { label: menu.label, icon: menu.icon, path: menu.path, sortOrder: menu.sortOrder },
      });
  }
  const allMenus = await db.select().from(schema.menus);
  const menuMap = new Map(allMenus.map((m) => [m.key, m]));

  // Set parent IDs
  for (const menu of MENUS) {
    if (menu.parentKey) {
      const parent = menuMap.get(menu.parentKey);
      const current = menuMap.get(menu.key);
      if (parent && current) {
        const { eq } = await import('drizzle-orm');
        await db
          .update(schema.menus)
          .set({ parentId: parent.id })
          .where(eq(schema.menus.id, current.id));
      }
    }
  }

  // 5. Insert role_menus
  console.log('  → role_menus');
  await db.delete(schema.roleMenus);
  for (const [roleCode, menuKeys] of Object.entries(ROLE_MENUS)) {
    const roleId = roleMap.get(roleCode)!;
    for (const menuKey of menuKeys) {
      const menu = menuMap.get(menuKey);
      if (menu) {
        await db.insert(schema.roleMenus).values({ roleId, menuId: menu.id });
      }
    }
  }

  // 6. Insert users
  console.log('  → users');
  for (const user of USERS) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await db
      .insert(schema.users)
      .values({
        username: user.username,
        password: hashedPassword,
        nickname: user.nickname,
        email: user.email,
        roleCode: user.roleCode,
        status: (user as { status?: 'active' | 'disabled' }).status ?? 'active',
        createdAt: new Date(user.createdAt),
      })
      .onDuplicateKeyUpdate({
        set: { nickname: user.nickname, email: user.email, roleCode: user.roleCode },
      });
  }

  console.log('Seed complete!');
  await connection.end();
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
