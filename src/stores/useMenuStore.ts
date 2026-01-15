import { defineStore } from 'pinia'
import { ref } from 'vue'
import router from '@/router'
import { getUserRoutes } from '@/api/caidanguanlijiekou'
import type { RouteRecordRaw } from 'vue-router'

/**
 * 菜单项接口（用于侧边栏显示）
 */
export interface MenuItem {
  id: number
  name: string
  path: string
  icon?: string
  children?: MenuItem[]
}

/**
 * 后端 API 返回的 RouteVO 类型
 */
interface APIRouteVO {
  name?: string
  path?: string
  redirect?: string
  component?: string
  meta?: {
    title?: string
    icon?: string
    hidden?: boolean
    keepAlive?: boolean
    permissions?: string[]
  }
  children?: APIRouteVO[]
}

/**
 * 将后端 RouteVO 转换为 MenuItem（用于侧边栏）
 */
function toMenuItem(route: APIRouteVO, id = 0): MenuItem {
  return {
    id: id++,
    name: route.meta?.title || route.name || '',
    path: route.path || '',
    icon: route.meta?.icon,
    children: route.children?.map(child => toMenuItem(child, id)) || []
  }
}

/**
 * 将后端 RouteVO 转换为 Vue Route
 */
function transformRoute(route: APIRouteVO): RouteRecordRaw {
  const vueRoute: RouteRecordRaw = {
    path: route.path || '',
    name: route.name,
    meta: {
      title: route.meta?.title,
      icon: route.meta?.icon,
      hidden: route.meta?.hidden,
      keepAlive: route.meta?.keepAlive,
      permissions: route.meta?.permissions
    }
  }

  // 处理重定向
  if (route.redirect) {
    ;(vueRoute as any).redirect = route.redirect
  }

  // 处理组件
  if (route.component) {
    const componentPath = route.component.replace('@/', '')
    vueRoute.component = () => import(`../${componentPath}`)
  }

  // 递归处理子路由
  if (route.children && route.children.length > 0) {
    vueRoute.children = route.children.map(child => transformRoute(child))
  }

  return vueRoute
}

export const useMenuStore = defineStore('menu', () => {
  // 菜单列表（用于侧边栏渲染）
  const menuList = ref<MenuItem[]>([])

  // 路由是否已加载
  const routesLoaded = ref(false)

  /**
   * 获取用户路由并动态注册
   */
  async function fetchUserRoutes() {
    if (routesLoaded.value) {
      return
    }

    try {
      // 获取当前用户有权限的路由
      const res = await getUserRoutes()
      if (res.data?.data) {
        const routes = res.data.data as APIRouteVO[]

        // 转换为 MenuItem 用于侧边栏显示
        menuList.value = routes.map((route, index) => toMenuItem(route, index))

        // 动态添加路由到 Vue Router
        routes.forEach((route) => {
          try {
            const vueRoute = transformRoute(route)
            router.addRoute('home', vueRoute)
          } catch (error) {
            console.warn('Failed to add route:', route.path, error)
          }
        })

        routesLoaded.value = true
      }
    } catch (error) {
      console.error('Failed to fetch user routes:', error)
      throw error
    }
  }

  /**
   * 重置路由状态
   */
  function resetRoutes() {
    routesLoaded.value = false
    menuList.value = []
  }

  /**
   * 获取扁平化的菜单列表（用于面包屑等）
   */
  function getFlatMenus(menus: MenuItem[] = menuList.value): MenuItem[] {
    const result: MenuItem[] = []
    const traverse = (list: MenuItem[]) => {
      list.forEach(menu => {
        result.push(menu)
        if (menu.children?.length) {
          traverse(menu.children)
        }
      })
    }
    traverse(menus)
    return result
  }

  /**
   * 根据路径查找菜单
   */
  function findMenuByPath(path: string, menus: MenuItem[] = menuList.value): MenuItem | null {
    for (const menu of menus) {
      if (menu.path === path) {
        return menu
      }
      if (menu.children?.length) {
        const found = findMenuByPath(path, menu.children)
        if (found) return found
      }
    }
    return null
  }

  return {
    menuList,
    routesLoaded,
    fetchUserRoutes,
    resetRoutes,
    getFlatMenus,
    findMenuByPath
  }
})
