import { HomeFilled, InfoFilled, Setting, User } from '@element-plus/icons-vue'
import type { MenuItem } from '@/types/layout'

/**
 * 共享菜单配置
 * 所有布局组件使用统一的菜单数据源
 */
export const menuItems: MenuItem[] = [
  { index: '/', label: '主页', icon: HomeFilled },
  { index: '/about', label: '关于', icon: InfoFilled },
  {
    index: '/system',
    label: '系统管理',
    icon: Setting,
    children: [
      { index: '/system/config', label: '主题设置' }
    ]
  },
  { index: '/user/profile', label: '个人中心', icon: User }
]

/**
 * 获取顶级菜单项（用于 mix 模式 Header）
 */
export function getTopLevelMenuItems(): MenuItem[] {
  return menuItems.map(item => ({
    index: item.index,
    label: item.label,
    icon: item.icon
  }))
}

/**
 * 根据顶级菜单路径获取子菜单项（用于 mix 模式 Sidebar）
 * @param topMenuIndex 顶级菜单的 index
 * @returns 子菜单项数组，如果没有子菜单则返回空数组
 */
export function getSubMenuItems(topMenuIndex: string): MenuItem[] {
  const topItem = menuItems.find(item => item.index === topMenuIndex)
  return topItem?.children || []
}

/**
 * 根据当前路由路径查找所属的顶级菜单
 * @param currentPath 当前路由路径
 * @returns 顶级菜单的 index
 */
export function findTopMenuByPath(currentPath: string): string {
  // 精确匹配
  const exactMatch = menuItems.find(item => item.index === currentPath)
  if (exactMatch) return exactMatch.index

  // 子菜单匹配
  for (const item of menuItems) {
    if (item.children?.some(child => child.index === currentPath)) {
      return item.index
    }
  }

  // 路径前缀匹配
  for (const item of menuItems) {
    if (currentPath.startsWith(item.index) && item.index !== '/') {
      return item.index
    }
  }

  return '/'
}
