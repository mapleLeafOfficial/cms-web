import axios from 'axios'
import { ElMessage } from 'element-plus'
import { API_BASE_URL } from './constants'

const myAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true
})

// 请求拦截器 - 添加 token
myAxios.interceptors.request.use(
  function (config) {
    // 从 localStorage 获取 token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  function (error) {
    return Promise.reject(error)
  }
)

// 响应拦截器
myAxios.interceptors.response.use(
  function (response) {
    const { data } = response
    // 40100: 未登录处理
    if (data.code === 40100) {
      if (
        !response.request.responseURL.includes('user/get/login') &&
        !response.request.responseURL.includes('/auth/login') &&
        !window.location.pathname.includes('/user/login')
      ) {
        ElMessage.warning('请先登录')
        // 清除 token
        localStorage.removeItem('token')
        window.location.href = `/user/login?redirect=${window.location.href}`
      }
    }
    // 40300: 权限不足处理
    if (data.code === 40300) {
      ElMessage.error(data.message || '权限不足，需要管理员权限')
    }
    return response
  },
  function (error) {
    return Promise.reject(error)
  }
)

export default myAxios
