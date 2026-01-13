# Requirements Document

## Introduction

本功能实现后台管理系统的多模式布局切换能力。系统布局根据 Pinia Store 中的 `navMode` 字段动态渲染不同的布局组件，支持三种布局模式：经典侧边栏（vertical）、顶部导航（horizontal）和混合模式（mix）。

## Glossary

- **Layout_System**: 布局系统，负责根据配置动态渲染不同布局组件的核心模块
- **NavMode**: 导航模式配置值，可选 `vertical`、`horizontal`、`mix`
- **VerticalLayout**: 经典侧边栏布局组件，Logo 和菜单在左侧，Header 在顶部
- **HorizontalLayout**: 顶部导航布局组件，Logo 和菜单都在 Header，无侧边栏
- **MixLayout**: 混合模式布局组件，Header 放一级菜单，侧边栏放子菜单
- **SystemConfigStore**: Pinia Store，存储系统配置包括 navMode

## Requirements

### Requirement 1: 布局入口统一管理

**User Story:** As a 开发者, I want 在 `src/layouts/index.vue` 中统一管理布局入口, so that 可以通过 `<component :is="...">` 动态挂载具体布局组件。

#### Acceptance Criteria

1. THE Layout_System SHALL provide a unified entry point at `src/layouts/index.vue`
2. WHEN navMode changes, THE Layout_System SHALL dynamically switch to the corresponding layout component
3. THE Layout_System SHALL use Vue's `<component :is="...">` for dynamic component mounting

### Requirement 2: 经典侧边栏布局（Vertical）

**User Story:** As a 用户, I want 使用经典侧边栏布局, so that Logo 和菜单显示在左侧，Header 在顶部。

#### Acceptance Criteria

1. WHEN navMode equals `vertical`, THE Layout_System SHALL render VerticalLayout component
2. THE VerticalLayout SHALL display Logo in the sidebar header area
3. THE VerticalLayout SHALL display navigation menu in the sidebar
4. THE VerticalLayout SHALL display Header at the top without navigation menu
5. THE VerticalLayout SHALL support sidebar collapse functionality

### Requirement 3: 顶部导航布局（Horizontal）

**User Story:** As a 用户, I want 使用顶部导航布局, so that Logo 和菜单都在 Header 中，无侧边栏。

#### Acceptance Criteria

1. WHEN navMode equals `horizontal`, THE Layout_System SHALL render HorizontalLayout component
2. THE HorizontalLayout SHALL display Logo in the Header left area
3. THE HorizontalLayout SHALL display navigation menu in the Header center area
4. THE HorizontalLayout SHALL NOT render any sidebar
5. THE HorizontalLayout SHALL provide full-width content area

### Requirement 4: 混合模式布局（Mix）

**User Story:** As a 用户, I want 使用混合模式布局, so that Header 显示一级菜单，侧边栏显示当前选中的子菜单。

#### Acceptance Criteria

1. WHEN navMode equals `mix`, THE Layout_System SHALL render MixLayout component
2. THE MixLayout SHALL display Logo in the Header left area
3. THE MixLayout SHALL display top-level menu items in the Header
4. WHEN a top-level menu item is selected, THE MixLayout SHALL display its sub-menu items in the sidebar
5. IF the selected top-level menu has no sub-menu, THEN THE MixLayout SHALL hide the sidebar

### Requirement 5: 响应式移动端适配

**User Story:** As a 移动端用户, I want 在小屏幕设备上获得良好的布局体验, so that 可以通过抽屉菜单访问导航。

#### Acceptance Criteria

1. WHEN screen width is less than 768px, THE Layout_System SHALL switch to mobile mode
2. WHILE in mobile mode, THE Layout_System SHALL hide the sidebar and show a menu trigger button
3. WHEN the menu trigger is clicked, THE Layout_System SHALL open a drawer containing the navigation menu
4. THE Layout_System SHALL close the drawer when navigating to a new route

### Requirement 6: 布局组件文件解耦

**User Story:** As a 开发者, I want 三种布局拆分为独立的 `.vue` 文件, so that 代码结构清晰、易于维护。

#### Acceptance Criteria

1. THE Layout_System SHALL store VerticalLayout in `src/layouts/modes/VerticalLayout.vue`
2. THE Layout_System SHALL store HorizontalLayout in `src/layouts/modes/HorizontalLayout.vue`
3. THE Layout_System SHALL store MixLayout in `src/layouts/modes/MixLayout.vue`
4. THE Layout_System SHALL maintain shared components in `src/components/` directory
