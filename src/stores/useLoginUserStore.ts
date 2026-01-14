import { defineStore } from 'pinia'
import { ref } from 'vue'

const LOGIN_USER_KEY = 'loginUser'

export interface LoginUser {
  id?: number
  userName?: string
  userAccount?: string
  userAvatar?: string
  userRole?: string
}

export const useLoginUserStore = defineStore('loginUser', () => {
  // 从 localStorage 读取用户信息
  const getStoredUser = (): LoginUser => {
    try {
      const stored = localStorage.getItem(LOGIN_USER_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error('Failed to parse stored user:', error)
    }
    return { userName: '未登录' }
  }

  const loginUser = ref<LoginUser>(getStoredUser())

  async function fetchLoginUser() {
    // TODO: 调用后端接口获取当前用户
    // const res = await getCurrentUser()
    // loginUser.value = res.data
  }

  function setLoginUser(newLoginUser: LoginUser) {
    loginUser.value = newLoginUser
    // 同步更新 localStorage
    try {
      localStorage.setItem(LOGIN_USER_KEY, JSON.stringify(newLoginUser))
    } catch (error) {
      console.error('Failed to store user:', error)
    }
  }

  function clearLoginUser() {
    loginUser.value = { userName: '未登录' }
    localStorage.removeItem(LOGIN_USER_KEY)
  }

  return { loginUser, setLoginUser, clearLoginUser, fetchLoginUser }
})
