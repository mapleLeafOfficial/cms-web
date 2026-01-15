import { computed } from 'vue'
import { useMenuStore, type MenuItem as StoreMenuItem } from '@/stores/useMenuStore'
import type { MenuItem } from '@/types/layout'
import {
  House,
  InfoFilled,
  Setting,
  User,
  Management,
  Lock,
  Menu as MenuIcon,
  Tools,
  Key
} from '@element-plus/icons-vue'

/**
 * 获取菜单图标组件
 * 支持数据库中存储的 Element Plus 图标名称
 */
function getMenuIcon(iconName?: string): any {
  // 支持多种图标名称格式（兼容旧数据）
  const iconMap: Record<string, any> = {
    // 数据库中的图标名称（Element Plus 官方名称）
    'House': House,
    'Setting': Setting,
    'User': User,
    'Management': Management,
    'Lock': Lock,
    'Menu': MenuIcon,
    'Tools': Tools,
    'Key': Key,
    'InfoFilled': InfoFilled,

    // 兼容小写格式
    'home': House,
    'settings': Setting,
    'user': User,
    'users': Management,
    'role': Lock,
    'menu': MenuIcon,
    'tools': Tools,
    'key': Key,
    'about': InfoFilled
  }
  return iconName ? iconMap[iconName] : undefined
}

/**
 * 将后端菜单（StoreMenuItem）转换为前端菜单项（MenuItem）
 */
function transformMenuItem(menu: StoreMenuItem): MenuItem {
  const item: MenuItem = {
    index: menu.path,
    label: menu.name,
    icon: getMenuIcon(menu.icon)
  }

  // 递归处理子菜单
  if (menu.children && menu.children.length > 0) {
    item.children = menu.children
      .filter(child => child.type !== 2 && child.visible !== 0) // 过滤按钮和隐藏菜单
      .map(child => transformMenuItem(child))
  }

  return item
}

/**
 * 获取动态菜单项（从 useMenuStore）
 * 可以在组件中直接使用此函数获取菜单
 */
export function useDynamicMenu() {
  const menuStore = useMenuStore()

  // 动态菜单项
  const menuItems = computed<MenuItem[]>(() => {
    // 如果路由已加载，使用动态菜单
    if (menuStore.routesLoaded && menuStore.menuList.length > 0) {
      return menuStore.menuList.map(menu => transformMenuItem(menu))
    }

    // 否则使用静态菜单作为保底
    return staticMenuItems
  })

  return { menuItems }
}

/**
 * 静态菜单配置（保底菜单）
 */
export const staticMenuItems: MenuItem[] = [
  { index: '/home', label: '主页', icon: House },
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
 * @deprecated 使用 useDynamicMenu() 替代
 * 共享菜单配置（保留用于向后兼容）
 */
export const menuItems = staticMenuItems

/**
 * 获取顶级菜单项（用于 mix 模式 Header）
 */
export function getTopLevelMenuItems(): MenuItem[] {
  const { menuItems } = useDynamicMenu()
  return menuItems.value.map(item => ({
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
  const { menuItems } = useDynamicMenu()
  const topItem = menuItems.value.find(item => item.index === topMenuIndex)
  return topItem?.children || []
}

/**
 * 根据当前路由路径查找所属的顶级菜单
 * @param currentPath 当前路由路径
 * @returns 顶级菜单的 index
 */
export function findTopMenuByPath(currentPath: string): string {
  const { menuItems } = useDynamicMenu()

  // 精确匹配
  const exactMatch = menuItems.value.find(item => item.index === currentPath)
  if (exactMatch) return exactMatch.index

  // 子菜单匹配
  for (const item of menuItems.value) {
    if (item.children?.some(child => child.index === currentPath)) {
      return item.index
    }
  }

  // 路径前缀匹配
  for (const item of menuItems.value) {
    if (currentPath.startsWith(item.index) && item.index !== '/') {
      return item.index
    }
  }

  return '/home'
}
