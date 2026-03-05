export const ALL_PERMISSIONS = [
  'dashboard:view',
  'user:list',
  'user:create',
  'user:edit',
  'user:delete',
  'role:list',
  'role:create',
  'role:edit',
  'role:delete',
  'system:menu',
] as const;

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: [...ALL_PERMISSIONS],
  admin: ['dashboard:view', 'user:list', 'user:edit', 'system:menu'],
  guest: ['dashboard:view'],
};

export interface MockUser {
  id: string;
  username: string;
  password: string;
  nickname: string;
  email: string;
  avatar: string;
  role: string;
  status: 'active' | 'disabled';
  createdAt: string;
}

export const mockUsers: MockUser[] = [
  {
    id: '1',
    username: 'admin',
    password: 'admin123',
    nickname: '超级管理员',
    email: 'admin@example.com',
    avatar: '',
    role: 'super_admin',
    status: 'active',
    createdAt: '2025-01-01 00:00:00',
  },
  {
    id: '2',
    username: 'editor',
    password: 'editor123',
    nickname: '普通管理员',
    email: 'editor@example.com',
    avatar: '',
    role: 'admin',
    status: 'active',
    createdAt: '2025-02-01 00:00:00',
  },
  {
    id: '3',
    username: 'guest',
    password: 'guest123',
    nickname: '访客用户',
    email: 'guest@example.com',
    avatar: '',
    role: 'guest',
    status: 'active',
    createdAt: '2025-03-01 00:00:00',
  },
  {
    id: '4',
    username: 'user_a',
    password: '123456',
    nickname: '测试用户A',
    email: 'usera@example.com',
    avatar: '',
    role: 'admin',
    status: 'active',
    createdAt: '2025-04-01 00:00:00',
  },
  {
    id: '5',
    username: 'user_b',
    password: '123456',
    nickname: '测试用户B',
    email: 'userb@example.com',
    avatar: '',
    role: 'guest',
    status: 'disabled',
    createdAt: '2025-05-01 00:00:00',
  },
];

export const mockRoles = [
  {
    id: '1',
    name: '超级管理员',
    code: 'super_admin',
    description: '拥有系统所有权限',
    permissions: [...ALL_PERMISSIONS],
    createdAt: '2025-01-01 00:00:00',
  },
  {
    id: '2',
    name: '普通管理员',
    code: 'admin',
    description: '拥有部分管理权限',
    permissions: ['dashboard:view', 'user:list', 'user:edit', 'system:menu'],
    createdAt: '2025-01-01 00:00:00',
  },
  {
    id: '3',
    name: '访客',
    code: 'guest',
    description: '仅可查看仪表盘',
    permissions: ['dashboard:view'],
    createdAt: '2025-01-01 00:00:00',
  },
];

import type { MenuItem } from '@/types/auth';

export const MENUS_BY_ROLE: Record<string, MenuItem[]> = {
  super_admin: [
    { key: 'dashboard', label: '仪表盘', icon: 'DashboardOutlined', path: '/dashboard' },
    {
      key: 'system',
      label: '系统管理',
      icon: 'SafetyOutlined',
      children: [
        { key: 'user', label: '用户管理', icon: 'TeamOutlined', path: '/system/user' },
        { key: 'role', label: '角色管理', icon: 'SafetyOutlined', path: '/system/role' },
      ],
    },
  ],
  admin: [
    { key: 'dashboard', label: '仪表盘', icon: 'DashboardOutlined', path: '/dashboard' },
    {
      key: 'system',
      label: '系统管理',
      icon: 'SafetyOutlined',
      children: [{ key: 'user', label: '用户管理', icon: 'TeamOutlined', path: '/system/user' }],
    },
  ],
  guest: [{ key: 'dashboard', label: '仪表盘', icon: 'DashboardOutlined', path: '/dashboard' }],
};
