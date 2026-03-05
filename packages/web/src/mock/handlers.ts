import { http, HttpResponse, delay } from 'msw';
import type {
  CreateUserParams,
  UpdateUserParams,
  CreateRoleParams,
  UpdateRoleParams,
} from '@/types/system';
import { mockUsers, mockRoles, ROLE_PERMISSIONS, MENUS_BY_ROLE, type MockUser } from './data';

function omitPassword(user: MockUser) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

function ok<T>(data: T, message = 'success') {
  return HttpResponse.json({ code: 0, data, message });
}

function fail(code: number, message: string) {
  return HttpResponse.json({ code, data: null, message });
}

const tokenUserMap = new Map<string, MockUser>();

let users = [...mockUsers];
let roles = [...mockRoles];
let nextUserId = 100;
let nextRoleId = 100;

export const handlers = [
  // --- Auth ---
  http.post('/api/auth/login', async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as { username: string; password: string };
    const user = users.find((u) => u.username === body.username && u.password === body.password);
    if (!user) return fail(400, '用户名或密码错误');
    if (user.status === 'disabled') return fail(403, '账号已被禁用');

    const token = `mock-token-${user.id}-${Date.now()}`;
    tokenUserMap.set(token, user);

    return ok({
      token,
      userInfo: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role,
      },
    });
  }),

  http.get('/api/auth/userinfo', async ({ request }) => {
    await delay(100);
    const user = resolveUser(request);
    if (!user) return fail(401, '未登录');
    return ok({
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
    });
  }),

  http.get('/api/auth/permissions', async ({ request }) => {
    await delay(100);
    const user = resolveUser(request);
    if (!user) return fail(401, '未登录');
    return ok(ROLE_PERMISSIONS[user.role] ?? []);
  }),

  http.get('/api/auth/menus', async ({ request }) => {
    await delay(100);
    const user = resolveUser(request);
    if (!user) return fail(401, '未登录');
    return ok(MENUS_BY_ROLE[user.role] ?? []);
  }),

  // --- Users CRUD ---
  http.get('/api/users', async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || '1');
    const pageSize = Number(url.searchParams.get('pageSize') || '10');
    const start = (page - 1) * pageSize;
    const list = users.slice(start, start + pageSize).map(omitPassword);
    return ok({ list, total: users.length });
  }),

  http.post('/api/users', async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as CreateUserParams & { password: string };
    const newUser: MockUser = {
      id: String(nextUserId++),
      username: body.username,
      password: body.password || '123456',
      nickname: body.nickname,
      email: body.email,
      avatar: '',
      role: body.role,
      status: 'active',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };
    users.push(newUser);
    return ok(omitPassword(newUser));
  }),

  http.put('/api/users/:id', async ({ params, request }) => {
    await delay(200);
    const { id } = params;
    const body = (await request.json()) as UpdateUserParams;
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return fail(404, '用户不存在');
    users[idx] = { ...users[idx], ...body };
    return ok(omitPassword(users[idx]));
  }),

  http.delete('/api/users/:id', async ({ params }) => {
    await delay(200);
    const { id } = params;
    users = users.filter((u) => u.id !== id);
    return ok(null, '删除成功');
  }),

  // --- Roles CRUD ---
  http.get('/api/roles', async () => {
    await delay(200);
    return ok(roles);
  }),

  http.post('/api/roles', async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as CreateRoleParams;
    const newRole = {
      id: String(nextRoleId++),
      ...body,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };
    roles.push(newRole);
    return ok(newRole);
  }),

  http.put('/api/roles/:id', async ({ params, request }) => {
    await delay(200);
    const { id } = params;
    const body = (await request.json()) as UpdateRoleParams;
    const idx = roles.findIndex((r) => r.id === id);
    if (idx === -1) return fail(404, '角色不存在');
    roles[idx] = { ...roles[idx], ...body };
    return ok(roles[idx]);
  }),

  http.delete('/api/roles/:id', async ({ params }) => {
    await delay(200);
    const { id } = params;
    roles = roles.filter((r) => r.id !== id);
    return ok(null, '删除成功');
  }),
];

function resolveUser(request: Request): MockUser | undefined {
  const auth = request.headers.get('Authorization');
  if (!auth) return undefined;
  const token = auth.replace('Bearer ', '');
  return tokenUserMap.get(token);
}
