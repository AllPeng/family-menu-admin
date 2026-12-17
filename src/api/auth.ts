import { request } from '../utils/request'

/**
 * 用户信息（雪花 ID 由后端序列化为字符串）
 */
export interface UserInfo {
  id: string
  username: string
  nickname: string
  avatar: string | null
  phone: string | null
  /** 系统角色：ADMIN 管理员，USER 普通用户 */
  role: string
  /** 状态：1 正常，0 禁用 */
  status: number
  lastLoginAt: string | null
  createdAt: string | null
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  tokenType: string
  user: UserInfo
}

export function login(payload: LoginPayload) {
  return request<LoginResult>({
    url: '/auth/login',
    method: 'post',
    data: payload,
  })
}

export function fetchCurrentUser() {
  return request<UserInfo>({
    url: '/auth/me',
    method: 'get',
  })
}
