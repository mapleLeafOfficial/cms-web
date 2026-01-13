import type { Component } from 'vue'

/**
 * 导航模式类型
 * - vertical: 经典侧边栏布局
 * - horizontal: 顶部导航布局
 * - mix: 混合模式布局
 */
export type NavMode = 'vertical' | 'horizontal' | 'mix'

/**
 * 布局配置接口
 */
export interface LayoutConfig {
  navMode: NavMode
  sidebarWidth: number
  headerVisible: boolean
  footerVisible: boolean
}

/**
 * 菜单项接口
 */
export interface MenuItem {
  index: string           // 路由路径
  label: string           // 显示文本
  icon?: Component        // 图标组件
  children?: MenuItem[]   // 子菜单（用于 mix 模式）
}

/**
 * 混合模式布局状态
 */
export interface MixLayoutState {
  activeTopMenu: string        // 当前选中的一级菜单
  subMenuItems: MenuItem[]     // 当前一级菜单的子菜单项
  showSidebar: boolean         // 是否显示侧边栏
}

/**
 * GlobalSider 组件 Props
 */
export interface GlobalSiderProps {
  collapsed?: boolean      // 是否折叠
  showLogo?: boolean       // 是否显示 Logo
  menuItems?: MenuItem[]   // 可选：覆盖默认菜单（用于 mix 模式传入子菜单）
  mode?: 'full' | 'sub'    // 菜单模式：完整菜单 或 子菜单
}

/**
 * GlobalHeader 组件 Props
 */
export interface GlobalHeaderProps {
  showLogo?: boolean       // 是否显示 Logo
  showMenu?: boolean       // 是否显示菜单
  menuItems?: MenuItem[]   // 可选：覆盖默认菜单（用于 mix 模式只显示一级）
  onMenuSelect?: (index: string) => void  // 菜单选中回调（用于 mix 模式）
}
