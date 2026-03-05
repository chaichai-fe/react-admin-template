import { lazy } from 'react';
import { DashboardOutlined, TeamOutlined, SafetyOutlined } from '@ant-design/icons';

const Dashboard = lazy(() => import('@/pages/dashboard'));
const UserList = lazy(() => import('@/pages/system/user'));
const RoleList = lazy(() => import('@/pages/system/role'));

export interface AppRoute {
  path: string;
  element?: React.ReactNode;
  permission?: string;
  children?: AppRoute[];
  meta?: {
    title: string;
    icon?: React.ReactNode;
    hidden?: boolean;
  };
}

export const routes: AppRoute[] = [
  {
    path: '/dashboard',
    element: <Dashboard />,
    permission: 'dashboard:view',
    meta: { title: '仪表盘', icon: <DashboardOutlined /> },
  },
  {
    path: '/system',
    meta: { title: '系统管理', icon: <SafetyOutlined /> },
    permission: 'system:menu',
    children: [
      {
        path: '/system/user',
        element: <UserList />,
        permission: 'user:list',
        meta: { title: '用户管理', icon: <TeamOutlined /> },
      },
      {
        path: '/system/role',
        element: <RoleList />,
        permission: 'role:list',
        meta: { title: '角色管理', icon: <SafetyOutlined /> },
      },
    ],
  },
];
