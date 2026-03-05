import { useLocation } from 'react-router-dom';
import { Layout, Button, Dropdown, Breadcrumb, Space, Avatar } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuth } from '@/hooks/useAuth';
import { routes, type AppRoute } from '@/router/routes';

const { Header } = Layout;

interface HeaderBarProps {
  collapsed: boolean;
  onToggle: () => void;
}

function findBreadcrumbs(pathname: string, routeList: AppRoute[]): { title: string }[] {
  for (const route of routeList) {
    if (route.path === pathname) {
      return [{ title: route.meta?.title ?? '' }];
    }
    if (route.children) {
      const child = findBreadcrumbs(pathname, route.children);
      if (child.length) {
        return [{ title: route.meta?.title ?? '' }, ...child];
      }
    }
  }
  return [];
}

export default function HeaderBar({ collapsed, onToggle }: HeaderBarProps) {
  const userInfo = useAuthStore((s) => s.userInfo);
  const { logout } = useAuth();
  const location = useLocation();

  const breadcrumbs = findBreadcrumbs(location.pathname, routes);

  return (
    <Header className="!bg-white !px-4 lg:!px-6 flex items-center justify-between h-16 border-b border-slate-100 sticky top-0 z-10">
      <Space size="middle">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          className="!text-slate-500 hover:!text-indigo-600 !w-9 !h-9"
        />
        <Breadcrumb items={breadcrumbs} className="hidden sm:block" />
      </Space>

      <Dropdown
        menu={{
          items: [
            {
              key: 'role',
              label: (
                <span className="text-xs text-gray-400">角色：{userInfo?.role ?? '未知'}</span>
              ),
              disabled: true,
            },
            { type: 'divider' },
            {
              key: 'logout',
              icon: <LogoutOutlined />,
              label: '退出登录',
              onClick: logout,
              danger: true,
            },
          ],
        }}
        placement="bottomRight"
      >
        <div className="flex items-center gap-2 cursor-pointer rounded-full bg-slate-50 hover:bg-slate-100 transition-colors py-1.5 px-3">
          <Avatar size={28} icon={<UserOutlined />} className="!bg-indigo-500" />
          <span className="text-sm font-medium text-slate-700 hidden sm:inline">
            {userInfo?.nickname ?? userInfo?.username ?? '用户'}
          </span>
        </div>
      </Dropdown>
    </Header>
  );
}
