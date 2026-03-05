import type { PaginationParams, PaginationResult } from '@/types/api';
import type { User, CreateUserParams, UpdateUserParams } from '@/types/system';
import { get, post, put, del } from './request';

export function getUserList(params: PaginationParams) {
  return get<PaginationResult<User>>('/users', params);
}

export function createUser(data: CreateUserParams) {
  return post<User>('/users', data);
}

export function updateUser(id: string, data: UpdateUserParams) {
  return put<User>(`/users/${id}`, data);
}

export function deleteUser(id: string) {
  return del<null>(`/users/${id}`);
}
