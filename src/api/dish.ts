import { request } from '../utils/request'
import type { PageResult } from './user'

export interface DishInfo {
  id: string
  name: string
  category: string | null
  description: string | null
  coverUrl: string | null
  sort: number
  /** 状态：0 下架，1 上架 */
  status: number
  createdAt: string | null
  updatedAt: string | null
}

export interface DishQuery {
  page?: number
  size?: number
  keyword?: string
  status?: number
}

export interface DishPayload {
  name: string
  category?: string | null
  description?: string | null
  coverUrl?: string | null
  sort?: number
  status?: number
}

export function fetchDishes(params: DishQuery) {
  return request<PageResult<DishInfo>>({
    url: '/dishes',
    method: 'get',
    params,
  })
}

export function createDish(payload: DishPayload) {
  return request<DishInfo>({
    url: '/dishes',
    method: 'post',
    data: payload,
  })
}

export function updateDish(id: string, payload: DishPayload) {
  return request<DishInfo>({
    url: `/dishes/${id}`,
    method: 'put',
    data: payload,
  })
}

export function deleteDish(id: string) {
  return request<void>({
    url: `/dishes/${id}`,
    method: 'delete',
  })
}
