# Vue3 TSX Naive UI Template

这是一个基于 Vite 的 Vue3 工程模板，支持 `.vue`、`.ts`、`.tsx`，内置 Naive UI、Vue Router、Pinia、Axios、Less、Tailwind CSS、ESLint、Prettier、Husky、lint-staged、自动导入、路由 meta 类型、Pinia 持久化、浏览器 storage 封装和 lucide 图标方案。

## 快速开始

```bash
yarn install
yarn dev
```

如果 PowerShell 因执行策略拦截 `yarn.ps1`，可以使用：

```bash
yarn.cmd install
yarn.cmd dev
```

## 常用命令

```bash
yarn dev
yarn type-check
yarn lint:check
yarn lint
yarn format:check
yarn format
yarn build
yarn preview
```

## 目录结构

```text
src
├─ api              # 接口模块
├─ assets/styles    # Tailwind / Less 全局样式
├─ components       # Vue / TSX 组件
├─ config           # 环境配置封装
├─ icons            # 图标统一导出
├─ plugins          # Naive UI 全局 Provider
├─ router           # Vue Router 与 RouteMeta 类型
├─ stores           # Pinia 与持久化插件
├─ utils            # axios / storage 工具
├─ views            # 页面
├─ App.vue
├─ env.d.ts
└─ main.ts
```

## 工程规范

已配置：

- `eslint.config.js`：ESLint flat config
- `.prettierrc`：Prettier 格式化规则
- `.husky/pre-commit`：提交前自动执行
- `lint-staged`：只处理暂存文件

提交前默认执行：

```bash
yarn lint-staged
yarn type-check
```

## 自动导入

`vite.config.ts` 已配置：

- `unplugin-auto-import`：自动导入 `vue`、`vue-router`、`pinia`
- `unplugin-vue-components`：自动解析项目组件和 Naive UI 组件
- 自动生成 `src/auto-imports.d.ts` 和 `src/components.d.ts`

## 路由

路由入口在 `src/router/index.ts`，路由 meta 类型在 `src/router/types.d.ts`。

支持字段：

```ts
interface RouteMeta {
  title?: string
  icon?: string
  requiresAuth?: boolean
  keepAlive?: boolean
  layout?: 'default' | 'blank'
  order?: number
}
```

## Axios

请求封装在 `src/utils/request.ts`，包含：

- 请求/响应拦截
- token 注入
- refresh token 自动刷新
- 重复请求取消
- 全局 loading bar
- 错误提示开关
- 文件上传
- 文件下载
- 泛型返回值

示例：

```ts
import { http } from '@/utils/request'

export function getUserProfile() {
  return http.get<UserProfile>('/user/profile')
}

export function uploadAvatar(file: File) {
  return http.upload('/user/avatar', file)
}

export function downloadReport() {
  return http.download('/report/export', undefined, 'report.xlsx')
}
```

单个请求可关闭部分默认行为：

```ts
http.get('/public/info', undefined, {
  skipAuth: true,
  showLoading: false,
  showErrorMessage: false,
  repeatRequestCancel: false
})
```

## Pinia 持久化

Pinia 入口在 `src/stores/index.ts`，通用持久化插件在 `src/stores/plugins/persistedState.ts`。

Store 中可以这样配置：

```ts
export const useDemoStore = defineStore('demo', {
  state: () => ({
    token: '',
    theme: 'light'
  }),
  persist: {
    key: 'demo',
    storage: 'local',
    paths: ['token', 'theme']
  }
})
```

`storage` 支持：

- `local`
- `session`

浏览器存储工具在 `src/utils/storage.ts`：

```ts
localStorageService.set('token', 'abc')
const token = localStorageService.get('token', '')

sessionStorageService.set('tab', { active: 'home' })
const tab = sessionStorageService.get('tab', { active: 'home' })
```

## 图标方案

模板使用 `lucide-vue-next`，统一从 `src/icons/index.ts` 导出：

```vue
<script setup lang="ts">
import { Home } from '@/icons'
</script>

<template>
  <Home :size="18" />
</template>
```

## 环境配置

环境文件统一放在 `env/` 文件夹下，Vite 已在 `vite.config.ts` 中配置 `envDir`：

```text
env/.env
env/.env.development
env/.env.test
env/.env.production
```

统一读取入口在 `src/config/env.ts`：

```ts
import { appEnv } from '@/config/env'

console.log(appEnv.apiBaseUrl)
```

常用变量：

```env
VITE_APP_TITLE=Vue3 TSX Naive UI Template
VITE_APP_STORAGE_PREFIX=vue3-template
VITE_API_BASE_URL=/api
VITE_PROXY_TARGET=http://localhost:3000
VITE_REQUEST_TIMEOUT=15000
VITE_AUTH_STORAGE_KEY=access_token
VITE_REFRESH_STORAGE_KEY=refresh_token
VITE_REFRESH_TOKEN_URL=/auth/refresh
```

## 样式方案

项目支持 Less 和 Tailwind CSS。Tailwind 入口在 `src/assets/styles/tailwind.css`，配置文件为 `tailwind.config.cjs`。为了减少和 Naive UI 的全局样式冲突，模板默认关闭了 Tailwind Preflight。

```vue
<style scoped lang="less">
.panel {
  :deep(.n-tag) {
    font-weight: 600;
  }
}
</style>
```

```html
<div class="rounded-md bg-brand-50 p-4 text-brand-700">Tailwind utilities</div>
```
