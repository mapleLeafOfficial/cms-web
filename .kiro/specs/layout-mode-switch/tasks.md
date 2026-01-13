# Implementation Plan: 多模式布局切换

## Overview

基于设计文档，将多模式布局切换功能拆分为增量式的编码任务。每个任务构建在前一个任务之上，确保代码始终可运行。

## Tasks

- [x] 1. 创建基础设施和类型定义
  - 创建 `src/types/layout.ts` 定义 NavMode 类型和相关接口
  - 创建 `src/components/MenuConfig.ts` 共享菜单配置
  - 创建 `src/layouts/modes/` 目录结构
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 2. 实现经典侧边栏布局（VerticalLayout）
  - [x] 2.1 创建 `src/layouts/modes/VerticalLayout.vue`
    - 实现 Logo 在侧边栏顶部
    - 实现菜单在侧边栏
    - 实现 Header 不含导航菜单
    - 支持侧边栏折叠功能
    - 支持移动端抽屉菜单
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.1, 5.2, 5.3, 5.4_

- [x] 3. 实现顶部导航布局（HorizontalLayout）
  - [x] 3.1 创建 `src/layouts/modes/HorizontalLayout.vue`
    - 实现 Logo 在 Header 左侧
    - 实现导航菜单在 Header 中部
    - 无侧边栏，内容区全宽
    - 支持移动端抽屉菜单
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4_

- [x] 4. 实现混合模式布局（MixLayout）
  - [x] 4.1 创建 `src/layouts/modes/MixLayout.vue`
    - 实现 Logo 在 Header 左侧
    - 实现一级菜单在 Header
    - 实现子菜单在侧边栏
    - 无子菜单时隐藏侧边栏
    - 支持移动端抽屉菜单
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4_

- [-] 5. 实现布局入口和动态切换
  - [x] 5.1 创建 `src/layouts/index.vue` 统一入口
    - 使用 `<component :is="...">` 动态挂载布局
    - 根据 `navMode` 计算当前布局组件
    - 添加布局切换过渡动画
    - _Requirements: 1.1, 1.2, 1.3_
  - [ ]* 5.2 编写属性测试：NavMode 映射一致性
    - **Property 1: NavMode 到布局组件的映射一致性**
    - **Validates: Requirements 1.2, 2.1, 3.1, 4.1**

- [ ] 6. Checkpoint - 确保所有布局正常工作
  - 确保所有测试通过，如有问题请询问用户

- [ ] 7. 增强 GlobalHeader 和 GlobalSider 组件
  - [ ] 7.1 更新 `src/components/GlobalHeader.vue`
    - 添加 `showLogo`、`showMenu`、`menuItems` props
    - 添加 `onMenuSelect` 回调支持
    - _Requirements: 4.3_
  - [ ] 7.2 更新 `src/components/GlobalSider.vue`
    - 添加 `menuItems`、`mode` props
    - 支持传入子菜单覆盖默认菜单
    - _Requirements: 4.4, 4.5_
  - [ ]* 7.3 编写属性测试：Mix 模式菜单过滤和联动
    - **Property 2: Mix 模式菜单层级过滤**
    - **Property 3: Mix 模式子菜单联动**
    - **Validates: Requirements 4.3, 4.4, 4.5**

- [ ] 8. 更新路由配置使用新布局
  - 将路由中的布局组件引用更新为 `src/layouts/index.vue`
  - 验证三种模式下路由导航正常
  - _Requirements: 1.1_

- [ ] 9. Final Checkpoint - 完整功能验证
  - 确保所有测试通过，如有问题请询问用户

## Notes

- 标记 `*` 的任务为可选测试任务，可跳过以加快 MVP 开发
- 每个任务都引用了具体的需求条款以便追溯
- Checkpoint 任务用于阶段性验证
- 属性测试验证核心正确性属性
