import { get, post, put, del } from './request';

export function getUserList(params: API.PaginationParams) {
  return get<API.PaginationResult<System.User>>('/users', params);
}

export function createUser(data: System.CreateUserParams) {
  return post<System.User>('/users', data);
}

export function updateUser(id: string, data: System.UpdateUserParams) {
  return put<System.User>(`/users/${id}`, data);
}

export function deleteUser(id: string) {
  return del<null>(`/users/${id}`);
}
