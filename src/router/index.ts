import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/index.vue'),
    children: [
      {
        path: '',
        name: 'home',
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
      }
    ]
  },
  {
    path: '/user/login',
    name: 'userLogin',
    component: () => import('@/views/user/LoginView.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/user/register',
    name: 'userRegister',
    component: () => import('@/views/user/RegisterView.vue'),
    meta: { title: '注册' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
