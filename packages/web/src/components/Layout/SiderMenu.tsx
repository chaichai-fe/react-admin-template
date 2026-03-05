import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, type MenuProps } from 'antd';
import { usePermissionStore } from '@/store/usePermissionStore';
import { routes, type AppRoute } from '@/router/routes';

const { Sider } = Layout;

interface SiderMenuProps {
  collapsed: boolean;
}

type MenuItem = Required<MenuProps>['items'][number];

function buildMenuItems(
  routeList: AppRoute[],
  hasPermission: (code: string) => boolean,
): MenuItem[] {
  return routeList
    .filter((route) => {
      if (route.meta?.hidden) return false;
      if (route.permission && !hasPermission(route.permission)) return false;
      return true;
    })
    .map((route) => {
      const children = route.children ? buildMenuItems(route.children, hasPermission) : undefined;

      return {
        key: route.path,
        icon: route.meta?.icon,
        label: route.meta?.title,
        children: children?.length ? children : undefined,
      } as MenuItem;
    });
}

export default function SiderMenu({ collapsed }: SiderMenuProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasPermission = usePermissionStore((s) => s.hasPermission);

  const menuItems = useMemo(() => buildMenuItems(routes, hasPermission), [hasPermission]);

  const selectedKeys = [location.pathname];
  const openKeys = useMemo(() => {
    const paths = location.pathname.split('/').filter(Boolean);
    const keys: string[] = [];
    let current = '';
    for (const p of paths) {
      current += `/${p}`;
      keys.push(current);
    }
    return keys;
  }, [location.pathname]);

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={240}
      className="!bg-slate-900 sticky top-0 left-0 h-screen overflow-auto"
    >
      <div className="h-16 flex items-center justify-center gap-2 border-b border-white/10 mx-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">R</span>
        </div>
        {!collapsed && (
          <span className="text-white text-lg font-semibold tracking-tight whitespace-nowrap overflow-hidden">
            React Admin
          </span>
        )}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={selectedKeys}
        defaultOpenKeys={openKeys}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        className="!bg-transparent !border-none mt-2"
      />
    </Sider>
  );
}
