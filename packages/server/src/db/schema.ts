import { mysqlTable, int, varchar, datetime, mysqlEnum, primaryKey } from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  username: varchar('username', { length: 64 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  nickname: varchar('nickname', { length: 64 }).notNull(),
  email: varchar('email', { length: 128 }).notNull().default(''),
  avatar: varchar('avatar', { length: 512 }).notNull().default(''),
  roleCode: varchar('role_code', { length: 64 }).notNull(),
  status: mysqlEnum('status', ['active', 'disabled']).notNull().default('active'),
  createdAt: datetime('created_at').notNull().default(new Date()),
});

export const roles = mysqlTable('roles', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 64 }).notNull(),
  code: varchar('code', { length: 64 }).notNull().unique(),
  description: varchar('description', { length: 255 }).notNull().default(''),
  createdAt: datetime('created_at').notNull().default(new Date()),
});

export const permissions = mysqlTable('permissions', {
  id: int('id').autoincrement().primaryKey(),
  code: varchar('code', { length: 128 }).notNull().unique(),
  description: varchar('description', { length: 255 }).notNull().default(''),
});

export const rolePermissions = mysqlTable(
  'role_permissions',
  {
    roleId: int('role_id').notNull(),
    permissionId: int('permission_id').notNull(),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] })],
);

export const menus = mysqlTable('menus', {
  id: int('id').autoincrement().primaryKey(),
  key: varchar('key', { length: 64 }).notNull().unique(),
  label: varchar('label', { length: 64 }).notNull(),
  icon: varchar('icon', { length: 64 }),
  path: varchar('path', { length: 255 }),
  parentId: int('parent_id'),
  sortOrder: int('sort_order').notNull().default(0),
});

export const roleMenus = mysqlTable(
  'role_menus',
  {
    roleId: int('role_id').notNull(),
    menuId: int('menu_id').notNull(),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.menuId] })],
);

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  role: one(roles, { fields: [users.roleCode], references: [roles.code] }),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  rolePermissions: many(rolePermissions),
  roleMenus: many(roleMenus),
  users: many(users),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, { fields: [rolePermissions.roleId], references: [roles.id] }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
  }),
}));

export const menusRelations = relations(menus, ({ one, many }) => ({
  parent: one(menus, {
    fields: [menus.parentId],
    references: [menus.id],
    relationName: 'menuTree',
  }),
  children: many(menus, { relationName: 'menuTree' }),
  roleMenus: many(roleMenus),
}));

export const roleMenusRelations = relations(roleMenus, ({ one }) => ({
  role: one(roles, { fields: [roleMenus.roleId], references: [roles.id] }),
  menu: one(menus, { fields: [roleMenus.menuId], references: [menus.id] }),
}));

// Type helpers
export type UserRow = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type RoleRow = typeof roles.$inferSelect;
export type MenuRow = typeof menus.$inferSelect;
export type PermissionRow = typeof permissions.$inferSelect;
