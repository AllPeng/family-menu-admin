import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../stores/auth'

/**
 * 后端统一响应结构（对应后端 Result<T>）
 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: number
}

/**
 * 需要清除登录态并跳转登录页的错误码：
 * 401（未认证）、1005（TOKEN_INVALID，令牌无效或已过期）
 */
const UNAUTHORIZED_CODES = new Set([401, 1005])

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15_000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore().accessToken
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

function handleUnauthorized() {
  useAuthStore().clearAccessToken()
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

api.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResponse<unknown> | undefined
    if (body && typeof body === 'object' && 'code' in body && body.code !== 200) {
      if (UNAUTHORIZED_CODES.has(body.code)) {
        handleUnauthorized()
      }
      ElMessage.error(body.message || '请求失败')
      return Promise.reject(new Error(body.message || '请求失败'))
    }
    return response
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response?.status === 401) {
      handleUnauthorized()
    }
    const message = error.response?.data?.message || error.message || '网络异常，请稍后重试'
    ElMessage.error(message)
    return Promise.reject(error)
  },
)

/**
 * 发起请求并解包后端统一响应，直接返回业务数据 data。
 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await api.request<ApiResponse<T>>(config)
  return response.data.data
}

export default api
