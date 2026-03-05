import { get, post, put, del } from './request';

export function getRoleList() {
  return get<System.Role[]>('/roles');
}

export function createRole(data: System.CreateRoleParams) {
  return post<System.Role>('/roles', data);
}

export function updateRole(id: string, data: System.UpdateRoleParams) {
  return put<System.Role>(`/roles/${id}`, data);
}

export function deleteRole(id: string) {
  return del<null>(`/roles/${id}`);
}
