export interface User {
  id: string;
  username: string;
  nickname: string;
  email: string;
  role: string;
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  permissions: string[];
  createdAt: string;
}

export interface CreateUserParams {
  username: string;
  nickname: string;
  email: string;
  password: string;
  role: string;
}

export interface UpdateUserParams {
  nickname?: string;
  email?: string;
  role?: string;
  status?: 'active' | 'disabled';
}

export interface CreateRoleParams {
  name: string;
  code: string;
  description: string;
  permissions: string[];
}

export interface UpdateRoleParams {
  name?: string;
  description?: string;
  permissions?: string[];
}
