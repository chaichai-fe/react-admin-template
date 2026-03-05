declare namespace System {
  interface User {
    id: string;
    username: string;
    nickname: string;
    email: string;
    role: string;
    status: 'active' | 'disabled';
    createdAt: string;
  }

  interface Role {
    id: string;
    name: string;
    code: string;
    description: string;
    permissions: string[];
    createdAt: string;
  }

  interface CreateUserParams {
    username: string;
    nickname: string;
    email: string;
    password: string;
    role: string;
  }

  interface UpdateUserParams {
    nickname?: string;
    email?: string;
    role?: string;
    status?: 'active' | 'disabled';
  }

  interface CreateRoleParams {
    name: string;
    code: string;
    description: string;
    permissions: string[];
  }

  interface UpdateRoleParams {
    name?: string;
    description?: string;
    permissions?: string[];
  }
}
