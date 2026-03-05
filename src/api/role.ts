import type { Role, CreateRoleParams, UpdateRoleParams } from '@/types/system';
import { get, post, put, del } from './request';

export function getRoleList() {
  return get<Role[]>('/roles');
}

export function createRole(data: CreateRoleParams) {
  return post<Role>('/roles', data);
}

export function updateRole(id: string, data: UpdateRoleParams) {
  return put<Role>(`/roles/${id}`, data);
}

export function deleteRole(id: string) {
  return del<null>(`/roles/${id}`);
}
