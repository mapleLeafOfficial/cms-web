# CMS Web Frontend

CMS 管理系统前端项目 - 基于 Vue 3 + TypeScript + Element Plus

## 技术栈

- **框架:** Vue 3
- **语言:** TypeScript
- **构建工具:** Vite
- **UI 组件库:** Element Plus
- **状态管理:** Pinia
- **路由:** Vue Router
- **HTTP 客户端:** Axios

## 目录结构

```
cms-web/
├── src/
│   ├── api/              # API 接口 (OpenAPI 生成)
│   ├── assets/           # 静态资源
│   ├── components/       # 全局组件
│   │   └── GlobalHeader.vue
│   ├── layouts/          # 布局组件
│   │   └── BasicLayout.vue
│   ├── router/           # 路由配置
│   │   └── index.ts
│   ├── stores/           # Pinia 状态管理
│   │   └── useLoginUserStore.ts
│   ├── styles/           # 全局样式
│   │   └── main.css
│   ├── types/            # TypeScript 类型定义
│   │   └── common.ts
│   ├── views/            # 页面组件
│   │   ├── HomeView.vue
│   │   ├── AboutView.vue
│   │   └── user/
│   │       └── LoginView.vue
│   ├── App.vue           # 根组件
│   ├── main.ts           # 入口文件
│   └── request.ts        # Axios 封装
├── index.html            # HTML 模板
├── vite.config.ts        # Vite 配置
├── tsconfig.json         # TypeScript 配置
└── package.json          # 依赖配置
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 类型检查

```bash
npm run type-check
```

### OpenAPI 代码生成

启动后端服务后，运行以下命令生成 API 客户端代码：

```bash
npm run openapi
```

## 配置说明

### 代理配置

`vite.config.ts` 中配置了开发环境代理：

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

### Element Plus

已配置中文语言包，在 `main.ts` 中引入。

## 后端对接

1. 启动后端服务 (http://localhost:8080)
2. 运行 `npm run openapi` 生成 API 代码
3. 在组件中使用生成的 API 方法

## 开发规范

- 使用 Composition API (`<script setup>`)
- 组件文件使用 PascalCase 命名
- 使用 TypeScript 类型定义
- 遵循 Vue 3 风格指南
