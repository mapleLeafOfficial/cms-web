import axios from 'axios'
import { ElMessage } from 'element-plus'
import { API_BASE_URL } from './constants'

const myAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true
})

// 响应拦截器
myAxios.interceptors.response.use(
  function (response) {
    const { data } = response
    // 40100: 未登录处理
    if (data.code === 40100) {
      if (
        !response.request.responseURL.includes('user/get/login') &&
        !window.location.pathname.includes('/user/login')
      ) {
        ElMessage.warning('请先登录')
        window.location.href = `/user/login?redirect=${window.location.href}`
      }
    }
    return response
  },
  function (error) {
    return Promise.reject(error)
  }
)

export default myAxios
