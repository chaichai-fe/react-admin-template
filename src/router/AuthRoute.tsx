import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermissionStore } from '@/store/usePermissionStore';
import * as authApi from '@/api/auth';

interface AuthRouteProps {
  children: React.ReactNode;
  permission?: string;
}

export default function AuthRoute({ children, permission }: AuthRouteProps) {
  const token = useAuthStore((s) => s.token);
  const setUserInfo = useAuthStore((s) => s.setUserInfo);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();
  const permissions = usePermissionStore((s) => s.permissions);
  const hasPermission = usePermissionStore((s) => s.hasPermission);
  const setPermissions = usePermissionStore((s) => s.setPermissions);
  const setMenus = usePermissionStore((s) => s.setMenus);

  const needsInit = !!token && permissions.length === 0;
  const fetching = useRef(false);

  useEffect(() => {
    if (!needsInit || fetching.current) return;
    fetching.current = true;

    Promise.all([authApi.getUserInfo(), authApi.getPermissions(), authApi.getMenus()])
      .then(([userInfo, perms, menus]) => {
        setUserInfo(userInfo);
        setPermissions(perms);
        setMenus(menus);
      })
      .catch(() => {
        logout();
      })
      .finally(() => {
        fetching.current = false;
      });
  }, [needsInit, setUserInfo, setPermissions, setMenus, logout]);

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (needsInit) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
