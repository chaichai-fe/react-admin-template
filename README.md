# React Admin Template

基于 Vite + React 19 + TypeScript 的中后台管理系统模板，内置完整的 RBAC 三级权限控制机制。

## 技术栈

| 类别       | 技术                             |
| ---------- | -------------------------------- |
| 构建工具   | Vite 7                           |
| 前端框架   | React 19 + React Compiler        |
| 类型系统   | TypeScript 5 (strict)            |
| UI 组件    | Ant Design 6 + Tailwind CSS 4    |
| 路由       | React Router DOM 7               |
| 服务端状态 | TanStack React Query 5           |
| 客户端状态 | Zustand 5                        |
| HTTP 请求  | Axios                            |
| Mock 服务  | MSW 2 (Mock Service Worker)      |
| 代码规范   | ESLint + Prettier                |
| 提交规范   | Husky + Commitlint + lint-staged |
| 包管理     | pnpm                             |

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器（默认 http://localhost:3000）
pnpm dev

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview
```

## 预设账号

| 角色       | 账号   | 密码      | 角色编码      | 权限范围                                   |
| ---------- | ------ | --------- | ------------- | ------------------------------------------ |
| 超级管理员 | admin  | admin123  | `super_admin` | 全部 10 项权限                             |
| 普通管理员 | editor | editor123 | `admin`       | 仪表盘 + 用户管理（仅查看/编辑）+ 系统菜单 |
| 访客       | guest  | guest123  | `guest`       | 仅仪表盘查看                               |

## 目录结构

```
src/
├── api/                    # API 接口层
│   ├── request.ts          # Axios 实例（拦截器、错误处理）
│   ├── auth.ts             # 认证相关接口
│   ├── user.ts             # 用户管理接口
│   └── role.ts             # 角色管理接口
├── components/             # 公共组件
│   ├── AuthButton/         # 按钮级权限组件
│   ├── AuthWrapper/        # 组件级权限包裹器
│   └── Layout/             # 后台布局（Sider + Header + Content）
├── hooks/                  # 自定义 Hooks
│   ├── useAuth.ts          # 登录/登出/获取用户数据
│   └── usePermission.ts    # 权限判断
├── mock/                   # Mock 数据（MSW）
│   ├── data.ts             # 预设数据（用户、角色、权限码、菜单）
│   ├── handlers.ts         # MSW 请求处理器
│   └── index.ts            # Mock 启动入口
├── pages/                  # 页面组件（懒加载）
│   ├── login/              # 登录页
│   ├── dashboard/          # 仪表盘
│   ├── system/user/        # 用户管理（CRUD 权限示例）
│   ├── system/role/        # 角色管理（权限分配示例）
│   └── exception/          # 403 / 404
├── router/                 # 路由系统
│   ├── index.tsx           # 路由入口 + 懒加载
│   ├── routes.tsx          # 路由配置表（含权限标识）
│   └── AuthRoute.tsx       # 路由级权限守卫
├── store/                  # Zustand 全局状态
│   ├── useAuthStore.ts     # 认证状态（token、userInfo、persist）
│   └── usePermissionStore.ts # 权限状态（permissions、menus）
├── types/                  # 全局 TypeScript 类型声明
│   ├── api.d.ts            # 通用响应/分页类型
│   ├── auth.d.ts           # 认证/权限相关类型
│   ├── router.d.ts         # 路由类型
│   └── system.d.ts         # 业务实体类型（User、Role）
├── App.tsx                 # 应用入口（QueryClient + ConfigProvider）
├── main.tsx                # 启动文件（条件加载 Mock）
└── index.css               # 全局样式（Tailwind + 主题变量）
```

---

## 权限控制系统

### 架构概览

本模板采用 **RBAC（基于角色的访问控制）** 模型，实现了完整的三级权限控制：

```
用户登录
  ├── 1. POST /api/auth/login          → 获取 token + userInfo
  ├── 2. GET  /api/auth/permissions    → 获取权限码列表 string[]
  └── 3. GET  /api/auth/menus          → 获取可访问菜单树 MenuItem[]
        │
        ▼
  权限码存入 Zustand (usePermissionStore)
        │
        ├── 路由级 ── AuthRoute 组件读取权限码，判断是否放行
        ├── 组件级 ── AuthWrapper 组件包裹 UI 区域，无权限不渲染
        └── 按钮级 ── AuthButton 组件控制按钮显隐/禁用
```

### 权限码定义

格式规范：`模块:操作`

| 权限码           | 说明             | super_admin | admin | guest |
| ---------------- | ---------------- | :---------: | :---: | :---: |
| `dashboard:view` | 查看仪表盘       |      Y      |   Y   |   Y   |
| `user:list`      | 查看用户列表     |      Y      |   Y   |   -   |
| `user:create`    | 创建用户         |      Y      |   -   |   -   |
| `user:edit`      | 编辑用户         |      Y      |   Y   |   -   |
| `user:delete`    | 删除用户         |      Y      |   -   |   -   |
| `role:list`      | 查看角色列表     |      Y      |   -   |   -   |
| `role:create`    | 创建角色         |      Y      |   -   |   -   |
| `role:edit`      | 编辑角色         |      Y      |   -   |   -   |
| `role:delete`    | 删除角色         |      Y      |   -   |   -   |
| `system:menu`    | 访问系统管理菜单 |      Y      |   Y   |   -   |

新增功能时，需要在以下位置注册新权限码：

1. `src/mock/data.ts` 的 `ALL_PERMISSIONS` 数组
2. `src/mock/data.ts` 的 `ROLE_PERMISSIONS` 角色权限映射
3. 对应路由配置的 `permission` 字段
4. 页面组件中使用 `AuthButton` / `AuthWrapper` 引用

### 前后端通信协议

#### 统一响应结构

所有 API 响应遵循以下格式：

```typescript
interface Response<T = unknown> {
  code: number; // 业务状态码
  data: T; // 业务数据
  message: string; // 提示信息
}
```

| code  | 含义                | 前端处理                      |
| ----- | ------------------- | ----------------------------- |
| `0`   | 成功                | 解包返回 `data`               |
| `400` | 请求参数错误        | 弹出 message 提示             |
| `401` | 未认证 / token 过期 | 清除 token，重定向到 `/login` |
| `403` | 无权限              | 弹出 message 提示             |
| `404` | 资源不存在          | 弹出 message 提示             |
| `500` | 服务器错误          | 弹出 message 提示             |

#### 认证相关接口

**POST `/api/auth/login`** -- 用户登录

```typescript
// 请求
interface LoginParams {
  username: string;
  password: string;
}

// 响应 data
interface LoginResult {
  token: string; // JWT token，后续请求通过 Authorization: Bearer <token> 携带
  userInfo: UserInfo;
}

interface UserInfo {
  id: string;
  username: string;
  nickname: string;
  avatar?: string;
  role: string; // 角色编码：super_admin | admin | guest
}
```

**GET `/api/auth/userinfo`** -- 获取当前用户信息

```typescript
// 请求头：Authorization: Bearer <token>
// 响应 data: UserInfo（同上）
```

**GET `/api/auth/permissions`** -- 获取当前用户权限码列表

```typescript
// 请求头：Authorization: Bearer <token>
// 响应 data:
string[]
// 示例：["dashboard:view", "user:list", "user:create", "user:edit", "user:delete", ...]
```

**GET `/api/auth/menus`** -- 获取当前用户可访问菜单树

```typescript
// 请求头：Authorization: Bearer <token>
// 响应 data:
interface MenuItem {
  key: string; // 菜单唯一标识
  label: string; // 菜单显示名
  icon?: string; // 图标名称（antd icon 组件名）
  path?: string; // 路由路径（叶子节点才有）
  children?: MenuItem[]; // 子菜单
}
// 示例：
// [
//   { key: "dashboard", label: "仪表盘", icon: "DashboardOutlined", path: "/dashboard" },
//   {
//     key: "system", label: "系统管理", icon: "SafetyOutlined",
//     children: [
//       { key: "user", label: "用户管理", icon: "TeamOutlined", path: "/system/user" },
//       { key: "role", label: "角色管理", icon: "SafetyOutlined", path: "/system/role" }
//     ]
//   }
// ]
```

#### 分页查询协议

```typescript
// 请求参数（Query String）
interface PaginationParams {
  page: number; // 页码，从 1 开始
  pageSize: number; // 每页条数
}

// 响应 data
interface PaginationResult<T> {
  list: T[]; // 当前页数据
  total: number; // 总条数
}
```

#### 用户管理接口

| 方法   | 路径                            | 请求体             | 响应 data                |
| ------ | ------------------------------- | ------------------ | ------------------------ |
| GET    | `/api/users?page=1&pageSize=10` | -                  | `PaginationResult<User>` |
| POST   | `/api/users`                    | `CreateUserParams` | `User`                   |
| PUT    | `/api/users/:id`                | `UpdateUserParams` | `User`                   |
| DELETE | `/api/users/:id`                | -                  | `null`                   |

```typescript
interface User {
  id: string;
  username: string;
  nickname: string;
  email: string;
  role: string; // 角色编码
  status: 'active' | 'disabled'; // 账号状态
  createdAt: string; // "YYYY-MM-DD HH:mm:ss"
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
```

#### 角色管理接口

| 方法   | 路径             | 请求体             | 响应 data |
| ------ | ---------------- | ------------------ | --------- |
| GET    | `/api/roles`     | -                  | `Role[]`  |
| POST   | `/api/roles`     | `CreateRoleParams` | `Role`    |
| PUT    | `/api/roles/:id` | `UpdateRoleParams` | `Role`    |
| DELETE | `/api/roles/:id` | -                  | `null`    |

```typescript
interface Role {
  id: string;
  name: string; // 角色名称（显示用）
  code: string; // 角色编码（唯一标识）
  description: string;
  permissions: string[]; // 该角色拥有的权限码列表
  createdAt: string;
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
```

### 前端权限鉴权流程

```
1. 用户在登录页提交 username + password
2. 调用 POST /api/auth/login，获取 token + userInfo
3. token 存入 Zustand (useAuthStore)，通过 persist 中间件持久化到 localStorage
4. 并行调用 GET /api/auth/permissions + GET /api/auth/menus
5. 权限码列表和菜单树存入 usePermissionStore
6. 跳转到 /dashboard

页面刷新时：
1. useAuthStore 从 localStorage 恢复 token
2. AuthRoute 检测到 token 存在，允许访问
3. 如果 permissionStore 为空，useAuth.fetchUserData() 重新拉取权限数据

请求鉴权：
1. Axios 请求拦截器从 localStorage 读取 token
2. 自动注入 Authorization: Bearer <token> 请求头
3. 响应拦截器检测到 code=401 时自动清除 token 并跳转登录页
```

### 1. 路由级权限

在路由配置中声明 `permission` 字段，`AuthRoute` 组件自动判断：

```tsx
// router/routes.tsx
{
  path: '/system/user',
  element: <UserList />,
  permission: 'user:list',   // 需要 user:list 权限才能访问
  meta: { title: '用户管理', icon: <TeamOutlined /> },
}
```

`AuthRoute` 守卫逻辑：

| 条件                                        | 行为                                              |
| ------------------------------------------- | ------------------------------------------------- |
| 无 token                                    | 重定向到 `/login`，携带 `state.from` 记录来源路径 |
| 有 token + 路由无 permission                | 直接放行                                          |
| 有 token + 路由有 permission + 用户有该权限 | 放行                                              |
| 有 token + 路由有 permission + 用户无该权限 | 重定向到 `/403`                                   |

### 2. 组件级权限

使用 `AuthWrapper` 包裹需要权限的 UI 区域，无权限时不渲染子组件：

```tsx
import AuthWrapper from '@/components/AuthWrapper';

// 单权限
<AuthWrapper permission="user:list">
  <UserTable />
</AuthWrapper>

// 多权限 -- 满足任一即可（默认 mode="any"）
<AuthWrapper permission={['user:edit', 'user:create']}>
  <EditForm />
</AuthWrapper>

// 多权限 -- 需全部满足
<AuthWrapper permission={['user:edit', 'user:delete']} mode="all">
  <BatchOperations />
</AuthWrapper>

// 自定义无权限回退 UI
<AuthWrapper permission="user:list" fallback={<Empty description="暂无权限" />}>
  <UserTable />
</AuthWrapper>
```

Props 定义：

| Prop         | 类型                 | 默认值  | 说明               |
| ------------ | -------------------- | ------- | ------------------ |
| `permission` | `string \| string[]` | 必填    | 权限码             |
| `mode`       | `'any' \| 'all'`     | `'any'` | 多权限时的逻辑关系 |
| `fallback`   | `ReactNode`          | `null`  | 无权限时的回退 UI  |
| `children`   | `ReactNode`          | 必填    | 有权限时渲染的内容 |

### 3. 按钮级权限

使用 `AuthButton` 替代 antd Button，支持 `hidden`（隐藏）和 `disabled`（禁用）两种策略：

```tsx
import AuthButton from '@/components/AuthButton';

// 无权限时隐藏按钮（默认策略）
<AuthButton permission="user:delete" type="primary" danger>
  删除用户
</AuthButton>

// 无权限时禁用按钮 + 提示
<AuthButton permission="user:delete" strategy="disabled" type="primary" danger>
  删除用户
</AuthButton>
```

Props 定义（继承 antd `ButtonProps`）：

| Prop         | 类型                     | 默认值     | 说明               |
| ------------ | ------------------------ | ---------- | ------------------ |
| `permission` | `string`                 | 必填       | 权限码             |
| `strategy`   | `'hidden' \| 'disabled'` | `'hidden'` | 无权限时的行为策略 |

`disabled` 策略时，按钮会被禁用并包裹 `Tooltip` 提示"暂无权限"。

### 4. 编程式权限判断

```tsx
import { usePermission } from '@/hooks/usePermission';

function MyComponent() {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermission();

  // 单权限判断
  if (hasPermission('user:create')) {
    /* ... */
  }

  // 满足任一
  if (hasAnyPermission(['user:edit', 'user:create'])) {
    /* ... */
  }

  // 需全部满足
  if (hasAllPermissions(['user:edit', 'user:delete'])) {
    /* ... */
  }
}
```

也可以直接从 store 中调用（非组件场景）：

```typescript
import { usePermissionStore } from '@/store/usePermissionStore';

const hasPermission = usePermissionStore.getState().hasPermission;
if (hasPermission('user:create')) {
  /* ... */
}
```

---

## Mock 服务

开发环境默认启用 MSW mock 服务，通过 `.env.development` 中的 `VITE_ENABLE_MOCK=true` 控制。

关闭 mock 以连接真实后端 API：

```bash
# .env.development
VITE_ENABLE_MOCK=false
```

Mock 层的实现位于 `src/mock/`，仅在开发环境通过动态 import 加载，不会打包进生产构建。

### 从 Mock 切换到真实后端 API

本项目的 Mock 层（MSW）运行在浏览器 Service Worker 中，拦截前端发出的 HTTP 请求并返回模拟数据。业务代码中的 API 调用（`src/api/`）**完全不需要修改**，只需关闭 Mock 并让请求打到真实后端即可。

#### 第一步：关闭 Mock

```bash
# .env.development
VITE_ENABLE_MOCK=false   # 改为 false
```

关闭后 `main.tsx` 中的 `import('./mock')` 不会执行，MSW 不启动，请求直接走网络。

#### 第二步：配置后端代理

编辑 `vite.config.ts`，将 `/api` 代理到真实后端地址：

```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',  // 替换为真实后端地址
      changeOrigin: true,
      // 如果后端接口没有 /api 前缀，取消下行注释进行重写
      // rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
},
```

生产环境则通过 Nginx 或网关转发，不需要 Vite 代理。

#### 第三步：后端实现接口

后端需要实现以下接口，并遵循统一响应格式 `{ code: number, data: T, message: string }`：

**认证接口（必须实现）：**

| 方法 | 路径                    | 说明             | 要点                                    |
| ---- | ----------------------- | ---------------- | --------------------------------------- |
| POST | `/api/auth/login`       | 登录             | 验证账密，返回 JWT token + userInfo     |
| GET  | `/api/auth/userinfo`    | 获取当前用户信息 | 从 token 解析用户，返回 UserInfo        |
| GET  | `/api/auth/permissions` | 获取权限码列表   | 根据用户角色查询权限码，返回 `string[]` |
| GET  | `/api/auth/menus`       | 获取菜单树       | 根据权限生成菜单树，返回 `MenuItem[]`   |

**业务接口（按需实现）：**

| 方法   | 路径                            | 说明             |
| ------ | ------------------------------- | ---------------- |
| GET    | `/api/users?page=1&pageSize=10` | 用户列表（分页） |
| POST   | `/api/users`                    | 创建用户         |
| PUT    | `/api/users/:id`                | 更新用户         |
| DELETE | `/api/users/:id`                | 删除用户         |
| GET    | `/api/roles`                    | 角色列表         |
| POST   | `/api/roles`                    | 创建角色         |
| PUT    | `/api/roles/:id`                | 更新角色         |
| DELETE | `/api/roles/:id`                | 删除角色         |

> 各接口的完整请求/响应数据结构见上方「前后端通信协议」章节。

#### 第四步：鉴权对接要点

1. **Token 传递**：前端 Axios 拦截器自动在请求头注入 `Authorization: Bearer <token>`，后端从该 header 解析用户身份

2. **401 处理**：后端 token 过期或无效时返回 `{ code: 401, ... }`，前端拦截器会自动清除 token 并跳转登录页

3. **权限码格式**：后端返回的权限码必须与前端路由配置中的 `permission` 字段一致，格式为 `模块:操作`（如 `user:list`、`role:delete`）

4. **菜单树格式**：后端返回的菜单数据结构需符合 `MenuItem` 接口：
   ```typescript
   interface MenuItem {
     key: string; // 唯一标识
     label: string; // 显示名称
     icon?: string; // 图标名称
     path?: string; // 路由路径（叶子节点）
     children?: MenuItem[]; // 子菜单
   }
   ```

#### 第五步：验证

1. 启动后端服务
2. `pnpm dev` 启动前端（确认 `VITE_ENABLE_MOCK=false`）
3. 打开浏览器 DevTools Network 面板，确认请求打到真实后端
4. 使用真实账号登录，验证权限码和菜单是否正确返回
5. 测试不同角色用户的页面/按钮权限表现

#### 常见问题

**Q: 可以 Mock 和真实接口混用吗？**

可以。MSW 的 `onUnhandledRequest: 'bypass'` 配置意味着没有匹配 mock handler 的请求会直接穿透到网络。你可以只保留部分 handler，让已对接的接口走真实后端，未对接的继续走 Mock。

**Q: 后端响应格式和前端不一致怎么办？**

在 `src/api/request.ts` 的响应拦截器中做数据格式转换。例如后端用 `status` 而不是 `code`：

```typescript
instance.interceptors.response.use((response) => {
  const res = response.data;
  // 适配后端字段名
  const normalized = {
    code: res.status ?? res.code,
    data: res.result ?? res.data,
    message: res.msg ?? res.message,
  };
  // ... 后续处理
});
```

**Q: 生产环境怎么部署？**

生产构建 (`pnpm build`) 不包含 Mock 代码。API 请求路径为相对路径 `/api/...`，通过 Nginx 反向代理转发到后端：

```nginx
location /api/ {
    proxy_pass http://backend-server:8080/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

---

## 可用脚本

| 命令              | 说明                |
| ----------------- | ------------------- |
| `pnpm dev`        | 启动开发服务器      |
| `pnpm build`      | 构建生产版本        |
| `pnpm preview`    | 预览构建结果        |
| `pnpm lint`       | ESLint 检查         |
| `pnpm lint:fix`   | ESLint 自动修复     |
| `pnpm format`     | Prettier 格式化     |
| `pnpm type-check` | TypeScript 类型检查 |

## Git 提交规范

本项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范，通过 Husky + Commitlint 强制执行。

提交格式：

```
type(scope?): subject
```

支持的 type：

| Type       | 说明                   |
| ---------- | ---------------------- |
| `feat`     | 新功能                 |
| `fix`      | Bug 修复               |
| `docs`     | 文档变更               |
| `style`    | 代码格式（不影响逻辑） |
| `refactor` | 代码重构               |
| `perf`     | 性能优化               |
| `test`     | 测试相关               |
| `build`    | 构建/依赖变更          |
| `ci`       | CI 配置                |
| `chore`    | 其他杂项               |
| `revert`   | 回滚提交               |

示例：

```bash
git commit -m "feat(auth): 添加登录页面"
git commit -m "fix(permission): 修复按钮权限判断逻辑"
git commit -m "docs: 更新 README"
```

## 开发约定

1. **状态管理选择**：服务端数据用 React Query，全局客户端状态用 Zustand，局部状态用 useState
2. **API 调用**：所有请求通过 `src/api/request.ts` 封装，按模块组织在 `src/api/` 下
3. **路径别名**：使用 `@/` 代替 `src/` 的相对路径
4. **路由懒加载**：页面组件统一使用 `React.lazy()` 动态导入
5. **React Compiler**：已启用 React Compiler，无需手动使用 `useMemo`/`useCallback`/`React.memo` 优化
6. **权限控制**：新增功能必须注册权限码并在相应组件中使用权限控制，前端权限仅控制 UI 展示，后端必须做二次校验
7. **类型安全**：所有 API 响应/请求体必须有对应的 TypeScript 类型声明
