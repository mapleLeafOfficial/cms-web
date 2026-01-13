# Design Document: 多模式布局切换

## Overview

本设计实现一个灵活的多模式布局系统，通过 Pinia Store 中的 `navMode` 配置动态切换三种布局模式。采用 Vue 3 Composition API + TypeScript 实现，遵循组件解耦原则，确保代码可维护性和扩展性。

## Architecture

### 整体架构图

```mermaid
graph TB
    subgraph "Entry Point"
        A[src/layouts/index.vue]
    end
    
    subgraph "Layout Modes"
        B[VerticalLayout.vue]
        C[HorizontalLayout.vue]
        D[MixLayout.vue]
    end
    
    subgraph "Shared Components"
        E[GlobalHeader.vue]
        F[GlobalSider.vue]
        G[MenuItems - 共享菜单配置]
    end
    
    subgraph "State Management"
        H[useSystemConfigStore]
        I[navMode: vertical/horizontal/mix]
    end
    
    A -->|dynamic :is| B
    A -->|dynamic :is| C
    A -->|dynamic :is| D
    
    B --> E
    B --> F
    C --> E
    D --> E
    D --> F
    
    H --> I
    I -->|computed| A
```

### 文件结构

```
src/
├── layouts/
│   ├── index.vue              # 统一入口，动态组件挂载
│   └── modes/
│       ├── VerticalLayout.vue  # 经典侧边栏布局
│       ├── HorizontalLayout.vue # 顶部导航布局
│       └── MixLayout.vue       # 混合模式布局
├── components/
│   ├── GlobalHeader.vue       # 全局头部（已存在，需适配）
│   ├── GlobalSider.vue        # 全局侧边栏（已存在，需适配）
│   └── MenuConfig.ts          # 共享菜单配置
└── stores/
    └── useSystemConfigStore.ts # 系统配置 Store（已存在）
```

## Components and Interfaces

### 1. 布局入口组件 (src/layouts/index.vue)

```typescript
// 核心逻辑
interface LayoutEntry {
  // 根据 navMode 计算当前布局组件
  currentLayout: ComputedRef<Component>
}

// 组件映射
const layoutMap = {
  vertical: VerticalLayout,
  horizontal: HorizontalLayout,
  mix: MixLayout
}
```

### 2. 布局组件 Props 接口

```typescript
// 所有布局组件共享的 Props
interface LayoutProps {
  // 移动端状态由各布局内部管理
}

// 混合模式特有状态
interface MixLayoutState {
  activeTopMenu: string        // 当前选中的一级菜单
  subMenuItems: MenuItem[]     // 当前一级菜单的子菜单项
  showSidebar: boolean         // 是否显示侧边栏
}
```

### 3. 菜单配置接口

```typescript
// src/components/MenuConfig.ts
interface MenuItem {
  index: string           // 路由路径
  label: string           // 显示文本
  icon?: Component        // 图标组件
  children?: MenuItem[]   // 子菜单（用于 mix 模式）
}

// 导出菜单配置
export const menuItems: MenuItem[] = [
  { index: '/', label: '主页', icon: HomeFilled },
  { index: '/about', label: '关于', icon: InfoFilled },
  { 
    index: '/system', 
    label: '系统管理', 
    icon: Setting,
    children: [
      { index: '/system/config', label: '主题设置' },
      { index: '/system/users', label: '用户管理' }
    ]
  }
]
```

### 4. GlobalSider 组件增强

```typescript
// 新增 Props
interface GlobalSiderProps {
  collapsed?: boolean      // 是否折叠
  showLogo?: boolean       // 是否显示 Logo
  menuItems?: MenuItem[]   // 可选：覆盖默认菜单（用于 mix 模式传入子菜单）
  mode?: 'full' | 'sub'    // 菜单模式：完整菜单 或 子菜单
}
```

### 5. GlobalHeader 组件增强

```typescript
// 新增 Props
interface GlobalHeaderProps {
  showLogo?: boolean       // 是否显示 Logo
  showMenu?: boolean       // 是否显示菜单
  menuItems?: MenuItem[]   // 可选：覆盖默认菜单（用于 mix 模式只显示一级）
  onMenuSelect?: (index: string) => void  // 菜单选中回调（用于 mix 模式）
}
```

## Data Models

### NavMode 类型定义

```typescript
// src/types/layout.ts
export type NavMode = 'vertical' | 'horizontal' | 'mix'

export interface LayoutConfig {
  navMode: NavMode
  sidebarWidth: number
  headerVisible: boolean
  footerVisible: boolean
}
```

### Store 状态结构

```typescript
// useSystemConfigStore 中已有 navMode
// 类型增强
interface SystemConfigState {
  navMode: NavMode  // 'vertical' | 'horizontal' | 'mix'
  // ... 其他配置
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: NavMode 到布局组件的映射一致性

*For any* valid navMode value (`vertical`, `horizontal`, `mix`), the Layout_System SHALL always render the corresponding layout component, and this mapping SHALL be deterministic and consistent.

**Validates: Requirements 1.2, 2.1, 3.1, 4.1**

### Property 2: Mix 模式菜单层级过滤

*For any* menu configuration with nested items, the MixLayout Header SHALL only display top-level menu items (items without parent), and the count of displayed items SHALL equal the count of top-level items in the configuration.

**Validates: Requirements 4.3**

### Property 3: Mix 模式子菜单联动

*For any* top-level menu item selection in MixLayout:
- If the selected item has children, the sidebar SHALL display exactly those children
- If the selected item has no children, the sidebar SHALL be hidden

**Validates: Requirements 4.4, 4.5**

## Error Handling

### 无效 NavMode 处理

```typescript
// 当 navMode 值无效时，回退到默认布局
const currentLayout = computed(() => {
  const mode = configStore.navMode as NavMode
  return layoutMap[mode] || layoutMap['vertical'] // 默认回退到 vertical
})
```

### 菜单配置异常处理

```typescript
// 空菜单或无效菜单配置时的处理
const safeMenuItems = computed(() => {
  if (!Array.isArray(menuItems) || menuItems.length === 0) {
    console.warn('Menu configuration is empty or invalid')
    return []
  }
  return menuItems
})
```

### 移动端检测失败处理

```typescript
// 窗口 resize 事件监听失败时的回退
const isMobile = ref(false)

const checkMobile = () => {
  try {
    isMobile.value = window.innerWidth < 768
  } catch (e) {
    console.warn('Failed to detect screen width, defaulting to desktop mode')
    isMobile.value = false
  }
}
```

## Testing Strategy

### 单元测试

使用 Vitest 进行组件单元测试：

1. **布局入口测试** - 验证 `index.vue` 根据不同 navMode 渲染正确组件
2. **各布局组件测试** - 验证每个布局组件的结构和行为
3. **响应式测试** - 验证移动端适配逻辑

### 属性测试

使用 fast-check 进行属性测试：

1. **NavMode 映射属性** - 生成随机有效 navMode，验证组件映射
2. **菜单过滤属性** - 生成随机菜单结构，验证 Mix 模式的菜单过滤逻辑
3. **子菜单联动属性** - 生成随机菜单选择，验证侧边栏显示逻辑

### 测试配置

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    // 属性测试最少运行 100 次
    testTimeout: 30000
  }
})
```

## Implementation Notes

### 布局切换动画

建议使用 Vue 的 `<Transition>` 组件包裹动态布局，提供平滑的切换体验：

```vue
<Transition name="layout-fade" mode="out-in">
  <component :is="currentLayout" :key="configStore.navMode" />
</Transition>
```

### 性能优化

1. 使用 `defineAsyncComponent` 懒加载布局组件
2. 使用 `shallowRef` 存储当前布局组件引用
3. 避免在布局切换时重新渲染整个页面内容

### 样式隔离

每个布局组件使用 `scoped` 样式，共享样式提取到 `src/styles/layout.css`

