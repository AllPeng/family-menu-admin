import { request } from '../utils/request'
import type { UserInfo } from './auth'

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
  pages: number
}

export interface UserQuery {
  page?: number
  size?: number
  keyword?: string
}

export interface UserCreatePayload {
  username: string
  password: string
  nickname: string
  phone?: string
}

export function fetchUsers(params: UserQuery) {
  return request<PageResult<UserInfo>>({
    url: '/users',
    method: 'get',
    params,
  })
}

export function createUser(payload: UserCreatePayload) {
  return request<UserInfo>({
    url: '/users',
    method: 'post',
    data: payload,
  })
}
