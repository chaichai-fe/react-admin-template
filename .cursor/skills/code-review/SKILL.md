# React Admin Code Review Skill

## 触发条件

当用户要求 review 代码、检查代码质量、或在提交 PR 前进行代码审查时，使用本 Skill。

## 项目技术栈

- **构建**: Vite 7 + React Compiler (babel-plugin-react-compiler)
- **框架**: React 19 + TypeScript (strict mode)
- **UI**: Ant Design 6 + @ant-design/icons
- **路由**: React Router DOM 7
- **服务端状态**: TanStack React Query 5
- **客户端状态**: Zustand 5 (persist middleware)
- **请求**: Axios (封装在 `src/api/request.ts`)
- **Mock**: MSW 2 (仅开发环境)
- **权限**: 三级权限控制 (路由/组件/按钮)

## 代码审查清单

### 1. TypeScript 类型安全

- [ ] 禁止使用 `any`，必须使用具体类型或 `unknown`
- [ ] API 响应必须有对应的类型声明（在 `src/types/` 下）
- [ ] 组件 props 必须明确定义 interface/type
- [ ] 事件处理函数参数需要正确类型标注
- [ ] 避免非空断言 `!`，优先使用可选链 `?.` 和空值合并 `??`

### 2. React 最佳实践

- [ ] **React Compiler 兼容**: 不要使用 `useMemo`/`useCallback`/`React.memo` 进行手动优化（React Compiler 自动处理）。仅在 hooks 依赖项确实需要稳定引用时使用
- [ ] 组件导出使用 `export default function ComponentName()` 格式
- [ ] 避免在 JSX 中定义内联函数（影响 Compiler 优化）
- [ ] 自定义 hooks 以 `use` 开头，放在 `src/hooks/` 目录
- [ ] 副作用逻辑使用 `useEffect`，数据获取使用 React Query
- [ ] 列表渲染必须有唯一的 `key` prop

### 3. 权限控制规范

- [ ] 路由级权限：路由配置中包含 `permission` 字段，由 `AuthRoute` 守卫
- [ ] 组件级权限：使用 `<AuthWrapper permission="xxx">` 包裹
- [ ] 按钮级权限：使用 `<AuthButton permission="xxx">` 替代普通 `Button`
- [ ] 权限码命名格式：`模块:操作`（如 `user:create`, `role:delete`）
- [ ] 新增页面/功能必须在 `src/mock/data.ts` 的 `ALL_PERMISSIONS` 中注册权限码
- [ ] 前端权限控制仅用于 UI 展示，后端必须做二次校验

### 4. 状态管理规范

- [ ] 服务端数据（API 响应）使用 React Query 管理，不要存入 Zustand
- [ ] 仅全局共享的客户端状态使用 Zustand（认证、权限）
- [ ] 组件局部状态使用 `useState`
- [ ] Zustand store 文件命名：`use[Name]Store.ts`
- [ ] React Query 的 `queryKey` 必须包含所有影响查询结果的参数

### 5. API 请求规范

- [ ] 所有 API 调用必须通过 `src/api/request.ts` 的封装方法
- [ ] API 函数按模块组织在 `src/api/` 目录下
- [ ] 使用 React Query 的 `useQuery`/`useMutation` 调用 API
- [ ] mutation 成功后使用 `queryClient.invalidateQueries()` 刷新缓存
- [ ] 错误处理由 Axios 拦截器统一处理，组件层面按需 catch

### 6. 文件组织与命名

- [ ] 目录使用 kebab-case（如 `system/user/`）
- [ ] 组件文件使用 PascalCase（如 `AuthButton/index.tsx`）
- [ ] 工具函数和 hooks 使用 camelCase
- [ ] 导入路径使用 `@/` 别名（而非相对路径）
- [ ] 每个目录的入口文件为 `index.tsx` 或 `index.ts`

### 7. 样式规范

- [ ] 优先使用 Ant Design 组件和内置样式
- [ ] 布局使用 antd 的 `Row`/`Col`/`Space`/`Flex`
- [ ] 避免内联样式，复杂样式使用 CSS Modules 或 styled-components
- [ ] 响应式设计使用 antd 的断点系统

### 8. 性能检查点

- [ ] 避免在组件顶层进行大量计算
- [ ] 大列表使用虚拟滚动（antd `Table` 内置 virtual）
- [ ] 路由组件使用 `React.lazy()` 懒加载
- [ ] 图片资源按需加载，使用适当格式（WebP 优先）
- [ ] 避免不必要的重渲染（信任 React Compiler）

## 审查流程

1. 先检查 TypeScript 类型安全
2. 检查 React 和 hooks 使用规范
3. 验证权限控制是否正确使用
4. 确认状态管理方式选择是否合理
5. 检查 API 调用规范
6. 验证文件组织和命名
7. 性能相关检查

## 输出格式

审查结果按严重程度分类：

- **Error**: 必须修复的问题（类型不安全、权限遗漏、安全隐患）
- **Warning**: 建议修复的问题（不规范的写法、潜在性能问题）
- **Info**: 优化建议（代码风格、可读性改进）
