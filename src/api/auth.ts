import { get, post } from './request';

export function login(params: Auth.LoginParams) {
  return post<Auth.LoginResult>('/auth/login', params);
}

export function getUserInfo() {
  return get<Auth.UserInfo>('/auth/userinfo');
}

export function getPermissions() {
  return get<string[]>('/auth/permissions');
}

export function getMenus() {
  return get<Auth.MenuItem[]>('/auth/menus');
}
