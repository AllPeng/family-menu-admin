import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchCurrentUser, login as loginApi, type UserInfo } from '../api/auth'

const TOKEN_STORAGE_KEY = 'family-menu-access-token'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY))
  const user = ref<UserInfo | null>(null)

  const isAuthenticated = computed(() => Boolean(accessToken.value))

  function setAccessToken(token: string | null) {
    accessToken.value = token
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  }

  function clearAccessToken() {
    setAccessToken(null)
    user.value = null
  }

  async function login(username: string, password: string) {
    const result = await loginApi({ username, password })
    setAccessToken(result.token)
    user.value = result.user
    return result
  }

  async function loadCurrentUser() {
    if (!accessToken.value) return null
    const currentUser = await fetchCurrentUser()
    user.value = currentUser
    return currentUser
  }

  function logout() {
    clearAccessToken()
  }

  return {
    accessToken,
    user,
    isAuthenticated,
    setAccessToken,
    clearAccessToken,
    login,
    loadCurrentUser,
    logout,
  }
})
