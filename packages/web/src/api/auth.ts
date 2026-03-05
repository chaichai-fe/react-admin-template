import type { LoginParams, LoginResult, UserInfo, MenuItem } from '@/types/auth';
import { get, post } from './request';

export function login(params: LoginParams) {
  return post<LoginResult>('/auth/login', params);
}

export function getUserInfo() {
  return get<UserInfo>('/auth/userinfo');
}

export function getPermissions() {
  return get<string[]>('/auth/permissions');
}

export function getMenus() {
  return get<MenuItem[]>('/auth/menus');
}
