import { request } from '../utils/request'
import type { PageResult } from './user'

export interface IngredientInfo {
  ingredientKey: string
  ingredientName: string
  /** 使用过的单位，多个单位以 / 分隔 */
  units: string | null
  recipeCount: number
  updatedAt: string | null
}

export interface IngredientQuery {
  page?: number
  size?: number
  keyword?: string
}

export function fetchIngredients(params: IngredientQuery) {
  return request<PageResult<IngredientInfo>>({
    url: '/ingredients',
    method: 'get',
    params,
  })
}
