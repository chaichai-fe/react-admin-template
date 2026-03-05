# React Admin Template

基于 **pnpm Monorepo** 的全栈中后台管理系统模板，前端 React 19 + 后端 Hono.js，内置完整的 RBAC 三级权限控制机制。

## 技术栈

### 前端（`packages/web`）

| 类别       | 技术                          |
| ---------- | ----------------------------- |
| 构建工具   | Vite 7                        |
| 前端框架   | React 19 + React Compiler     |
| 类型系统   | TypeScript 5 (strict)         |
| UI 组件    | Ant Design 6 + Tailwind CSS 4 |
| 路由       | React Router DOM 7            |
| 服务端状态 | TanStack React Query 5        |
| 客户端状态 | Zustand 5                     |
| HTTP 请求  | Axios                         |
| Mock 服务  | MSW 2 (Mock Service Worker)   |

### 后端（`packages/server`）

| 类别      | 技术              |
| --------- | ----------------- |
| HTTP 框架 | Hono.js 4         |
| 运行时    | Node.js (via tsx) |
| 数据库    | MySQL             |
| ORM       | Drizzle ORM       |
| 认证      | JWT (jose)        |
| 密码加密  | bcryptjs          |

### 工程化

| 类别     | 技术                             |
| -------- | -------------------------------- |
| 包管理   | pnpm workspace (monorepo)        |
| 代码规范 | ESLint + Prettier                |
| 提交规范 | Husky + Commitlint + lint-staged |

## 项目结构

```
react-admin/
├── pnpm-workspace.yaml          # pnpm 工作区配置
├── package.json                  # 根工作区（脚本 + 共享 devDeps）
├── eslint.config.js              # 根 ESLint 配置
├── .prettierrc                   # Prettier 配置
├── .lintstagedrc                 # lint-staged 配置
├── commitlint.config.cjs         # Commitlint 配置
├── .husky/                       # Git Hooks
│
├── packages/web/                 # 前端项目 @react-admin/web
│   ├── package.json
│   ├── vite.config.ts            # Vite 配置（含后端代理）
│   ├── tsconfig.json
│   ├── .env.development          # 开发环境变量
│   ├── .env.production           # 生产环境变量
│   ├── eslint.config.js
│   └── src/
│       ├── api/                  # API 接口层
│       │   ├── request.ts        # Axios 实例（拦截器、错误处理）
│       │   ├── auth.ts           # 认证相关接口
│       │   ├── user.ts           # 用户管理接口
│       │   └── role.ts           # 角色管理接口
│       ├── components/           # 公共组件
│       │   ├── AuthButton/       # 按钮级权限组件
│       │   ├── AuthWrapper/      # 组件级权限包裹器
│       │   └── Layout/           # 后台布局（Sider + Header + Content）
│       ├── config/               # 应用配置
│       │   └── app.ts            # 持久化方式等可配置项
│       ├── hooks/                # 自定义 Hooks
│       │   ├── useAuth.ts        # 登录/登出/获取用户数据
│       │   └── usePermission.ts  # 权限判断
│       ├── mock/                 # Mock 数据（MSW）
│       ├── pages/                # 页面组件（懒加载）
│       ├── router/               # 路由系统
│       ├── store/                # Zustand 全局状态
│       ├── types/                # TypeScript 类型声明
│       └── utils/                # 工具函数
│
└── packages/server/              # 后端项目 @react-admin/server
    ├── package.json
    ├── tsconfig.json
    ├── drizzle.config.ts         # Drizzle ORM 配置
    ├── .env                      # 环境变量（数据库连接、JWT 密钥）
    ├── eslint.config.js
    ├── drizzle/                  # 数据库迁移文件（自动生成）
    └── src/
        ├── index.ts              # Hono 应用入口
        ├── db/
        │   ├── schema.ts         # 数据库表结构定义
        │   ├── index.ts          # 数据库连接实例
        │   ├── migrate.ts        # 迁移执行脚本
        │   └── seed.ts           # 种子数据脚本
        ├── routes/
        │   ├── auth.ts           # 认证路由（login/userinfo/permissions/menus）
        │   ├── users.ts          # 用户 CRUD 路由
        │   └── roles.ts          # 角色 CRUD 路由
        ├── middleware/
        │   └── auth.ts           # JWT 认证中间件
        └── utils/
            ├── response.ts       # 统一响应工具
            └── jwt.ts            # JWT 签发/验证
```

## 快速开始

### 前置条件

- Node.js >= 18
- pnpm >= 9
- MySQL >= 8.0

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置数据库

编辑 `packages/server/.env`：

```bash
DATABASE_URL=mysql://root:your_password@localhost:3306/react_admin_template
JWT_SECRET=your-secret-key
PORT=8080
```

### 3. 初始化数据库

```bash
# 创建数据库（MySQL CLI）
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS react_admin_template CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 执行迁移（创建表结构）
pnpm db:migrate

# 填充种子数据（预设账号/角色/权限/菜单）
pnpm db:seed
```

### 4. 启动开发

```bash
# 同时启动前端 + 后端
pnpm dev

# 或分别启动
pnpm dev:web      # 前端 http://localhost:3000
pnpm dev:server   # 后端 http://localhost:8080
```

前端 Vite 已配置代理，开发时 `/api` 请求自动转发到后端 `localhost:8080`。

### 5. 构建

```bash
pnpm build          # 构建前端 + 后端
pnpm build:web      # 仅构建前端
pnpm build:server   # 仅构建后端
```

## 预设账号

| 角色       | 账号   | 密码      | 角色编码      | 权限范围                                   |
| ---------- | ------ | --------- | ------------- | ------------------------------------------ |
| 超级管理员 | admin  | admin123  | `super_admin` | 全部 10 项权限                             |
| 普通管理员 | editor | editor123 | `admin`       | 仪表盘 + 用户管理（仅查看/编辑）+ 系统菜单 |
| 访客       | guest  | guest123  | `guest`       | 仅仪表盘查看                               |

---

## 数据库设计

### ER 模型

```
users ──── N:1 ──── roles
                      │
              ┌───────┴───────┐
              │               │
        role_permissions   role_menus
              │               │
        permissions         menus (自引用树)
```

### 表结构

**users** — 用户表

| 字段       | 类型                       | 说明     |
| ---------- | -------------------------- | -------- |
| id         | INT AUTO_INCREMENT PK      | 主键     |
| username   | VARCHAR(64) UNIQUE         | 登录名   |
| password   | VARCHAR(255)               | 密码哈希 |
| nickname   | VARCHAR(64)                | 昵称     |
| email      | VARCHAR(128)               | 邮箱     |
| avatar     | VARCHAR(512)               | 头像 URL |
| role_code  | VARCHAR(64) → roles.code   | 角色编码 |
| status     | ENUM('active', 'disabled') | 状态     |
| created_at | DATETIME                   | 创建时间 |

**roles** — 角色表

| 字段        | 类型                  | 说明     |
| ----------- | --------------------- | -------- |
| id          | INT AUTO_INCREMENT PK | 主键     |
| name        | VARCHAR(64)           | 角色名称 |
| code        | VARCHAR(64) UNIQUE    | 角色编码 |
| description | VARCHAR(255)          | 描述     |
| created_at  | DATETIME              | 创建时间 |

**permissions** — 权限表

| 字段        | 类型                  | 说明   |
| ----------- | --------------------- | ------ |
| id          | INT AUTO_INCREMENT PK | 主键   |
| code        | VARCHAR(128) UNIQUE   | 权限码 |
| description | VARCHAR(255)          | 描述   |

**role_permissions** — 角色-权限关联表（复合主键）

| 字段          | 类型                 | 说明   |
| ------------- | -------------------- | ------ |
| role_id       | INT → roles.id       | 角色ID |
| permission_id | INT → permissions.id | 权限ID |

**menus** — 菜单表

| 字段       | 类型                  | 说明             |
| ---------- | --------------------- | ---------------- |
| id         | INT AUTO_INCREMENT PK | 主键             |
| key        | VARCHAR(64) UNIQUE    | 菜单唯一标识     |
| label      | VARCHAR(64)           | 显示名称         |
| icon       | VARCHAR(64)           | 图标名称         |
| path       | VARCHAR(255)          | 路由路径         |
| parent_id  | INT → menus.id        | 父菜单（自引用） |
| sort_order | INT                   | 排序             |

**role_menus** — 角色-菜单关联表（复合主键）

| 字段    | 类型           | 说明   |
| ------- | -------------- | ------ |
| role_id | INT → roles.id | 角色ID |
| menu_id | INT → menus.id | 菜单ID |

---

## 后端 API

### RESTful 设计原则

- 所有接口以 `/api` 为前缀
- 统一响应格式：`{ code: number, data: T, message: string }`
- 认证通过 `Authorization: Bearer <token>` 请求头传递
- 密码使用 bcrypt 哈希存储，永不返回密码字段

### 统一响应结构

```typescript
interface Response<T = unknown> {
  code: number; // 0=成功，其他=错误
  data: T; // 业务数据
  message: string; // 提示信息
}
```

| code  | 含义                | 处理方式                      |
| ----- | ------------------- | ----------------------------- |
| `0`   | 成功                | 解包返回 `data`               |
| `400` | 请求参数错误        | 弹出 message 提示             |
| `401` | 未认证 / token 过期 | 清除 token，重定向到 `/login` |
| `403` | 无权限 / 账号禁用   | 弹出 message 提示             |
| `404` | 资源不存在          | 弹出 message 提示             |

### 认证接口

**POST `/api/auth/login`** — 用户登录

```typescript
// 请求
{
  username: string;
  password: string;
}

// 响应 data
{
  token: string; // JWT，7天有效期
  userInfo: {
    id: string;
    username: string;
    nickname: string;
    avatar: string;
    role: string; // 角色编码
  }
}
```

**GET `/api/auth/userinfo`** — 获取当前用户信息（需认证）

```typescript
// 响应 data: UserInfo（同 login 中的 userInfo）
```

**GET `/api/auth/permissions`** — 获取当前用户权限码列表（需认证）

```typescript
// 响应 data: string[]
// 示例：["dashboard:view", "user:list", "user:create", ...]
```

**GET `/api/auth/menus`** — 获取当前用户可访问菜单树（需认证）

```typescript
// 响应 data: MenuItem[]
interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  path?: string;
  children?: MenuItem[];
}
```

### 用户管理接口（需认证）

| 方法   | 路径                            | 请求体             | 响应 data                |
| ------ | ------------------------------- | ------------------ | ------------------------ |
| GET    | `/api/users?page=1&pageSize=10` | —                  | `PaginationResult<User>` |
| POST   | `/api/users`                    | `CreateUserParams` | `User`                   |
| PUT    | `/api/users/:id`                | `UpdateUserParams` | `User`                   |
| DELETE | `/api/users/:id`                | —                  | `null`                   |

```typescript
interface User {
  id: string;
  username: string;
  nickname: string;
  email: string;
  role: string;
  status: 'active' | 'disabled';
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

### 角色管理接口（需认证）

| 方法   | 路径             | 请求体             | 响应 data |
| ------ | ---------------- | ------------------ | --------- |
| GET    | `/api/roles`     | —                  | `Role[]`  |
| POST   | `/api/roles`     | `CreateRoleParams` | `Role`    |
| PUT    | `/api/roles/:id` | `UpdateRoleParams` | `Role`    |
| DELETE | `/api/roles/:id` | —                  | `null`    |

```typescript
interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  permissions: string[];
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

### 分页协议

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

---

## 权限控制系统

### 架构概览

采用 **RBAC（基于角色的访问控制）** 模型，前后端协同实现三级权限控制：

```
用户登录
  ├── 1. POST /api/auth/login          → 后端验证账密，签发 JWT
  ├── 2. GET  /api/auth/permissions    → 后端查询角色权限码
  └── 3. GET  /api/auth/menus          → 后端查询角色可访问菜单
        │
        ▼
  权限码存入 Zustand (usePermissionStore)
        │
        ├── 路由级 ── AuthRoute 组件读取权限码，判断是否放行
        ├── 组件级 ── AuthWrapper 组件包裹 UI 区域，无权限不渲染
        └── 按钮级 ── AuthButton 组件控制按钮显隐/禁用
```

### 权限码矩阵

格式规范：`模块:操作`

| 权限码           | 说明             | super_admin | admin | guest |
| ---------------- | ---------------- | :---------: | :---: | :---: |
| `dashboard:view` | 查看仪表盘       |      Y      |   Y   |   Y   |
| `user:list`      | 查看用户列表     |      Y      |   Y   |   —   |
| `user:create`    | 创建用户         |      Y      |   —   |   —   |
| `user:edit`      | 编辑用户         |      Y      |   Y   |   —   |
| `user:delete`    | 删除用户         |      Y      |   —   |   —   |
| `role:list`      | 查看角色列表     |      Y      |   —   |   —   |
| `role:create`    | 创建角色         |      Y      |   —   |   —   |
| `role:edit`      | 编辑角色         |      Y      |   —   |   —   |
| `role:delete`    | 删除角色         |      Y      |   —   |   —   |
| `system:menu`    | 访问系统管理菜单 |      Y      |   Y   |   —   |

新增权限码时需要：

1. 在数据库 `permissions` 表中插入新记录
2. 在 `role_permissions` 表中关联到对应角色
3. 在前端路由配置中使用 `permission` 字段引用
4. 在页面组件中使用 `AuthButton` / `AuthWrapper` 引用

### 前端鉴权流程

#### 1. 登录态建立（首次登录）

1. 用户在登录页提交 `username + password`
2. 前端调用 `POST /api/auth/login`，后端返回 `token + userInfo`
3. `useAuthStore` 写入登录态，并通过 `persist` 中间件持久化
   （持久化方式由 `src/config/app.ts` 控制，支持 `localStorage` / `cookie`）
4. 登录成功后并行拉取：
   - `GET /api/auth/permissions`（权限码）
   - `GET /api/auth/menus`（菜单树）
5. `usePermissionStore` 写入 `permissions + menus`
6. 跳转到默认首页（`/dashboard`）

#### 2. 刷新恢复（页面 reload）

1. 应用启动时，`useAuthStore` 先从持久化介质恢复 `token`
2. `AuthRoute` 判断：
   - 无 `token`：重定向到 `/login`
   - 有 `token` 且权限数据已存在：直接放行
   - 有 `token` 但权限数据为空：触发权限恢复流程
3. 权限恢复流程通过 React Query 重新拉取：
   - `GET /api/auth/userinfo`
   - `GET /api/auth/permissions`
   - `GET /api/auth/menus`
4. 拉取期间展示全屏 loading，完成后再渲染业务路由

#### 3. 请求鉴权与失效兜底

1. Axios 请求拦截器统一注入 `Authorization: Bearer <token>`
2. 服务端返回业务码 `401`（未登录/过期）时：
   - 清空 `useAuthStore` 与 `usePermissionStore`
   - 记录当前访问路径（用于登录后回跳）
   - 跳转到 `/login`

#### 前端鉴权时序图

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant L as LoginPage
    participant A as AuthStore(Zustand)
    participant P as PermissionStore(Zustand)
    participant R as AuthRoute
    participant Q as React Query
    participant X as Axios拦截器
    participant S as API Server

    U->>L: 提交用户名/密码
    L->>S: POST /api/auth/login
    S-->>L: token + userInfo
    L->>A: setAuth(token, userInfo) + persist
    par 拉取权限
        L->>S: GET /api/auth/permissions
    and 拉取菜单
        L->>S: GET /api/auth/menus
    end
    S-->>L: permissions + menus
    L->>P: setPermissions + setMenus
    L->>R: navigate('/dashboard')
    R-->>U: 渲染受保护页面

    rect rgba(245,245,245,1)
        Note over U,R: 页面刷新后
        U->>R: 访问受保护路由
        R->>A: hydrate token from storage
        alt 有 token 且权限为空
            R->>Q: 触发恢复查询
            Q->>S: GET /api/auth/userinfo
            Q->>S: GET /api/auth/permissions
            Q->>S: GET /api/auth/menus
            S-->>Q: userInfo + permissions + menus
            Q->>A: 更新 userInfo
            Q->>P: 更新 permissions + menus
            R-->>U: loading 结束，放行渲染
        else 无 token
            R-->>U: redirect /login
        end
    end

    U->>X: 发起任意业务请求
    X->>S: 自动携带 Bearer token
    alt code = 401
        S-->>X: 未登录/登录过期
        X->>A: clearAuth()
        X->>P: clearPermissionData()
        X-->>U: redirect /login（保留 from）
    else code = 200
        S-->>X: 正常业务数据
    end
```

### 后端鉴权流程

#### 1. JWT 校验入口（auth 中间件）

1. 受保护接口请求到达后，先进入 `auth` 中间件
2. 中间件从 `Authorization` 请求头提取 `Bearer token`
3. 校验分支：
   - 请求头缺失或格式错误：返回 `{ code: 401, message: "未登录" }`
   - token 验签失败或过期：返回 `{ code: 401, message: "登录已过期" }`
   - token 有效：解析出 `userId/username/roleCode`，写入 `context`

#### 2. 路由处理阶段（基于身份执行业务）

1. 路由处理器通过 `c.get('jwtPayload')` 读取当前用户身份
2. 结合 `roleCode` 查询角色绑定数据：
   - 权限码（`permissions`）
   - 菜单（`menus`）
3. 将结果统一按约定响应结构返回前端

#### 3. 权限相关接口职责划分

- `GET /api/auth/userinfo`：返回当前登录用户基础信息
- `GET /api/auth/permissions`：返回当前用户权限码列表（用于前端路由/按钮鉴权）
- `GET /api/auth/menus`：返回当前用户可访问菜单树（用于动态菜单渲染）

#### 后端鉴权时序图

```mermaid
sequenceDiagram
    autonumber
    participant C as Client(前端)
    participant M as Auth Middleware
    participant J as JWT Verify(jose)
    participant H as Auth Handler
    participant D as DB

    C->>M: 请求受保护接口 + Authorization
    M->>M: 解析 Bearer token
    alt 缺少 token / 格式错误
        M-->>C: code=401, message=未登录
    else 有 token
        M->>J: verify(token)
        alt 验签失败或过期
            J-->>M: invalid / expired
            M-->>C: code=401, message=登录已过期
        else 验签通过
            J-->>M: jwtPayload(userId, username, roleCode)
            M->>H: 注入 c.set('jwtPayload')
            H->>D: 按 roleCode 查询 permissions / menus
            D-->>H: 权限码 + 菜单树
            H-->>C: code=0, data=...
        end
    end
```

### 1. 路由级权限

在路由配置中声明 `permission` 字段，`AuthRoute` 组件自动判断：

```tsx
// router/routes.tsx
{
  path: '/system/user',
  element: <UserList />,
  permission: 'user:list',
  meta: { title: '用户管理', icon: <TeamOutlined /> },
}
```

| 条件                                        | 行为                                              |
| ------------------------------------------- | ------------------------------------------------- |
| 无 token                                    | 重定向到 `/login`，携带 `state.from` 记录来源路径 |
| 有 token + 路由无 permission                | 直接放行                                          |
| 有 token + 路由有 permission + 用户有该权限 | 放行                                              |
| 有 token + 路由有 permission + 用户无该权限 | 重定向到 `/403`                                   |

### 2. 组件级权限

```tsx
import AuthWrapper from '@/components/AuthWrapper';

<AuthWrapper permission="user:list">
  <UserTable />
</AuthWrapper>

<AuthWrapper permission={['user:edit', 'user:create']} mode="any">
  <EditForm />
</AuthWrapper>

<AuthWrapper permission={['user:edit', 'user:delete']} mode="all">
  <BatchOperations />
</AuthWrapper>
```

| Prop         | 类型                 | 默认值  | 说明               |
| ------------ | -------------------- | ------- | ------------------ |
| `permission` | `string \| string[]` | 必填    | 权限码             |
| `mode`       | `'any' \| 'all'`     | `'any'` | 多权限时的逻辑关系 |
| `fallback`   | `ReactNode`          | `null`  | 无权限时的回退 UI  |
| `children`   | `ReactNode`          | 必填    | 有权限时渲染的内容 |

### 3. 按钮级权限

```tsx
import AuthButton from '@/components/AuthButton';

<AuthButton permission="user:delete" type="primary" danger>
  删除用户
</AuthButton>

<AuthButton permission="user:delete" strategy="disabled" type="primary" danger>
  删除用户
</AuthButton>
```

| Prop         | 类型                     | 默认值     | 说明               |
| ------------ | ------------------------ | ---------- | ------------------ |
| `permission` | `string`                 | 必填       | 权限码             |
| `strategy`   | `'hidden' \| 'disabled'` | `'hidden'` | 无权限时的行为策略 |

### 4. 编程式权限判断

```tsx
import { usePermission } from '@/hooks/usePermission';

function MyComponent() {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermission();

  if (hasPermission('user:create')) {
    /* ... */
  }
  if (hasAnyPermission(['user:edit', 'user:create'])) {
    /* ... */
  }
  if (hasAllPermissions(['user:edit', 'user:delete'])) {
    /* ... */
  }
}
```

---

## Mock 服务

前端项目内置 MSW mock 服务，可在无后端情况下独立运行。通过 `packages/web/.env.development` 控制：

```bash
VITE_ENABLE_MOCK=true   # 启用 mock（不需要后端）
VITE_ENABLE_MOCK=false  # 关闭 mock（请求走真实后端）
```

Mock 和真实接口可以混用——MSW 的 `onUnhandledRequest: 'bypass'` 配置意味着没有匹配 handler 的请求会穿透到网络。

---

## 可用脚本

### 根目录

| 命令                | 说明                  |
| ------------------- | --------------------- |
| `pnpm dev`          | 同时启动前端 + 后端   |
| `pnpm dev:web`      | 仅启动前端            |
| `pnpm dev:server`   | 仅启动后端            |
| `pnpm build`        | 构建所有包            |
| `pnpm build:web`    | 仅构建前端            |
| `pnpm build:server` | 仅构建后端            |
| `pnpm lint`         | ESLint 检查所有包     |
| `pnpm format`       | Prettier 格式化       |
| `pnpm db:generate`  | 生成 Drizzle 迁移文件 |
| `pnpm db:migrate`   | 执行数据库迁移        |
| `pnpm db:seed`      | 填充种子数据          |

### 前端（`packages/web`）

| 命令              | 说明                |
| ----------------- | ------------------- |
| `pnpm dev`        | 启动开发服务器      |
| `pnpm build`      | 构建生产版本        |
| `pnpm preview`    | 预览构建结果        |
| `pnpm lint`       | ESLint 检查         |
| `pnpm type-check` | TypeScript 类型检查 |

### 后端（`packages/server`）

| 命令               | 说明                     |
| ------------------ | ------------------------ |
| `pnpm dev`         | 启动开发服务器（热重载） |
| `pnpm build`       | TypeScript 编译          |
| `pnpm start`       | 运行编译后产物           |
| `pnpm db:generate` | 生成迁移文件             |
| `pnpm db:migrate`  | 执行迁移                 |
| `pnpm db:seed`     | 填充种子数据             |

---

## 部署

### 前端

```bash
pnpm build:web
# 产物在 packages/web/dist/，部署到静态服务器（Nginx 等）
```

Nginx 配置示例：

```nginx
server {
    listen 80;
    root /path/to/packages/web/dist;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://backend-server:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 后端

```bash
pnpm build:server
# 产物在 packages/server/dist/
cd packages/server && node dist/index.js
```

需要设置环境变量 `DATABASE_URL`、`JWT_SECRET`、`PORT`。

---

## Git 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范，通过 Husky + Commitlint 强制执行。

格式：`type(scope?): subject`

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
git commit -m "fix(server): 修复权限查询 SQL"
git commit -m "docs: 更新 README"
```

## 开发约定

1. **状态管理选择**：服务端数据用 React Query，全局客户端状态用 Zustand，局部状态用 useState
2. **API 调用**：前端所有请求通过 `packages/web/src/api/request.ts` 封装，按模块组织
3. **路径别名**：前端使用 `@/` 代替 `src/` 的相对路径
4. **路由懒加载**：页面组件统一使用 `React.lazy()` 动态导入
5. **React Compiler**：已启用 React Compiler，无需手动使用 `useMemo`/`useCallback`/`React.memo`
6. **权限控制**：新增功能必须在数据库注册权限码，前端权限仅控制 UI 展示，后端 JWT 中间件保障接口安全
7. **类型安全**：所有 API 响应/请求体必须有对应的 TypeScript 类型声明
8. **数据库变更**：修改 `packages/server/src/db/schema.ts` 后执行 `pnpm db:generate` 生成迁移，再执行 `pnpm db:migrate` 应用
