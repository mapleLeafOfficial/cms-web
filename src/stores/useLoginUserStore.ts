import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface LoginUser {
  id?: number
  userName?: string
  userAccount?: string
  userAvatar?: string
  userRole?: string
}

export const useLoginUserStore = defineStore('loginUser', () => {
  const loginUser = ref<LoginUser>({ userName: '未登录' })

  async function fetchLoginUser() {
    // TODO: 调用后端接口获取当前用户
    // const res = await getCurrentUser()
    // loginUser.value = res.data
  }

  function setLoginUser(newLoginUser: LoginUser) {
    loginUser.value = newLoginUser
  }

  return { loginUser, setLoginUser, fetchLoginUser }
})
