import { request } from '../utils/request'
import type { PageResult } from './user'

export interface RecipeInfo {
  id: string
  dishId: string
  dishName: string | null
  name: string
  description: string | null
  /** 难度：1 简单，2 中等，3 困难 */
  difficulty: number
  prepTime: number | null
  cookTime: number | null
  baseServings: number
  /** 状态：0 草稿，1 已发布，2 已下架 */
  status: number
  sort: number
  updatedAt: string | null
}

export interface RecipeStepInfo {
  id?: string
  stepNo?: number
  title?: string | null
  content: string
  duration?: number | null
  imageUrl?: string | null
}

export interface RecipeIngredientInfo {
  id?: string
  ingredientName: string
  ingredientKey?: string | null
  amount?: number | null
  unit: string
  /** 是否必需：1 是，0 否 */
  isEssential?: number
  remark?: string | null
  sort?: number
}

export interface RecipeDetailInfo {
  recipe: RecipeInfo
  steps: RecipeStepInfo[]
  ingredients: RecipeIngredientInfo[]
}

export interface RecipeQuery {
  page?: number
  size?: number
  keyword?: string
  status?: number
}

export interface RecipePayload {
  dishId: string
  name: string
  description?: string | null
  difficulty?: number
  prepTime?: number | null
  cookTime?: number | null
  baseServings?: number
  status?: number
  sort?: number
  steps?: RecipeStepInfo[]
  ingredients?: RecipeIngredientInfo[]
}

export function fetchRecipes(params: RecipeQuery) {
  return request<PageResult<RecipeInfo>>({
    url: '/recipes',
    method: 'get',
    params,
  })
}

export function fetchRecipeDetail(id: string) {
  return request<RecipeDetailInfo>({
    url: `/recipes/${id}`,
    method: 'get',
  })
}

export function createRecipe(payload: RecipePayload) {
  return request<RecipeDetailInfo>({
    url: '/recipes',
    method: 'post',
    data: payload,
  })
}

export function updateRecipe(id: string, payload: RecipePayload) {
  return request<RecipeDetailInfo>({
    url: `/recipes/${id}`,
    method: 'put',
    data: payload,
  })
}

export function deleteRecipe(id: string) {
  return request<void>({
    url: `/recipes/${id}`,
    method: 'delete',
  })
}
