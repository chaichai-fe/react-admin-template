import { Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermissionStore } from '@/store/usePermissionStore';
import * as authApi from '@/api/auth';

interface AuthRouteProps {
  children: React.ReactNode;
  permission?: string;
}

export default function AuthRoute({ children, permission }: AuthRouteProps) {
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const setUserInfo = useAuthStore((s) => s.setUserInfo);
  const location = useLocation();
  const permissions = usePermissionStore((s) => s.permissions);
  const hasPermission = usePermissionStore((s) => s.hasPermission);
  const setPermissions = usePermissionStore((s) => s.setPermissions);
  const setMenus = usePermissionStore((s) => s.setMenus);

  const needsInit = !!token && permissions.length === 0;

  const { isLoading, isError } = useQuery({
    queryKey: ['auth', 'init'],
    queryFn: async () => {
      const [userInfo, perms, menus] = await Promise.all([
        authApi.getUserInfo(),
        authApi.getPermissions(),
        authApi.getMenus(),
      ]);
      setUserInfo(userInfo);
      setPermissions(perms);
      setMenus(menus);
      return true;
    },
    enabled: needsInit,
    retry: false,
    staleTime: Infinity,
  });

  if (!token || isError) {
    if (isError) logout();
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isLoading || needsInit) {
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
