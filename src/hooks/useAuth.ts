import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermissionStore } from '@/store/usePermissionStore';
import * as authApi from '@/api/auth';

export function useAuth() {
  const navigate = useNavigate();
  const { setToken, setUserInfo, logout: clearAuth } = useAuthStore();
  const { setPermissions, setMenus, reset: resetPermission } = usePermissionStore();

  const login = useCallback(
    async (params: Auth.LoginParams) => {
      const result = await authApi.login(params);
      setToken(result.token);
      setUserInfo(result.userInfo);

      const [permissions, menus] = await Promise.all([
        authApi.getPermissions(),
        authApi.getMenus(),
      ]);
      setPermissions(permissions);
      setMenus(menus);

      message.success('登录成功');
      navigate('/dashboard', { replace: true });
    },
    [navigate, setToken, setUserInfo, setPermissions, setMenus],
  );

  const logout = useCallback(() => {
    clearAuth();
    resetPermission();
    navigate('/login', { replace: true });
  }, [navigate, clearAuth, resetPermission]);

  const fetchUserData = useCallback(async () => {
    const [userInfo, permissions, menus] = await Promise.all([
      authApi.getUserInfo(),
      authApi.getPermissions(),
      authApi.getMenus(),
    ]);
    setUserInfo(userInfo);
    setPermissions(permissions);
    setMenus(menus);
  }, [setUserInfo, setPermissions, setMenus]);

  return { login, logout, fetchUserData };
}
