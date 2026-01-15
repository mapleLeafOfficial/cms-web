import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useMenuStore } from '@/stores/useMenuStore'
import { useLoginUserStore } from '@/stores/useLoginUserStore'

// 静态路由（不需要认证）
const staticRoutes: RouteRecordRaw[] = [
  {
    path: '/user/login',
    name: 'userLogin',
    component: () => import('@/views/user/LoginView.vue'),
    meta: { title: '登录', noAuth: true }
  },
  {
    path: '/user/register',
    name: 'userRegister',
    component: () => import('@/views/user/RegisterView.vue'),
    meta: { title: '注册', noAuth: true }
  }
]

// 主布局路由
const mainRoute: RouteRecordRaw = {
  path: '/',
  name: 'home',
  component: () => import('@/layouts/index.vue'),
  redirect: '/home',
  children: [
    {
      path: 'home',
      name: 'homePage',
      component: () => import('@/views/HomeView.vue'),
      meta: { title: '主页' }
    },
    {
      path: 'about',
      name: 'about',
      component: () => import('@/views/AboutView.vue'),
      meta: { title: '关于' }
    },
    {
      path: 'system/config',
      name: 'systemConfig',
      component: () => import('@/views/system/SystemConfigView.vue'),
      meta: { title: '主题设置' }
    },
    {
      path: 'user/profile',
      name: 'userProfile',
      component: () => import('@/views/user/ProfileView.vue'),
      meta: { title: '个人中心' }
    },
    {
      path: 'user/management',
      name: 'userManagement',
      component: () => import('@/views/user/UserManagementView.vue'),
      meta: { title: '用户管理', perms: 'user:list' }
    },
    {
      path: 'role/management',
      name: 'roleManagement',
      component: () => import('@/views/role/RoleManagementView.vue'),
      meta: { title: '角色管理', perms: 'role:list' }
    },
    {
      path: 'menu/management',
      name: 'menuManagement',
      component: () => import('@/views/menu/MenuManagementView.vue'),
      meta: { title: '菜单管理', perms: 'menu:list' }
    }
    // 动态路由将通过 addRoute 添加到这里
  ]
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...staticRoutes, mainRoute]
})

// 路由守卫 - 实现动态路由加载
router.beforeEach(async (to, from, next) => {
  const userStore = useLoginUserStore()
  const menuStore = useMenuStore()

  // 不需要认证的页面直接放行
  if (to.meta.noAuth) {
    next()
    return
  }

  // 检查是否已登录
  const isLoggedIn = !!userStore.loginUser.id

  if (!isLoggedIn) {
    // 未登录，跳转到登录页
    if (to.path !== '/user/login') {
      next('/user/login')
    } else {
      next()
    }
    return
  }

  // 已登录，加载动态路由
  if (!menuStore.routesLoaded) {
    try {
      await menuStore.fetchUserRoutes()
      // 重新进入当前路由
      next({ ...to, replace: true })
    } catch (error) {
      console.error('Failed to load routes:', error)
      // 加载失败，跳转到主页
      next('/home')
    }
  } else {
    next()
  }
})

export default router
