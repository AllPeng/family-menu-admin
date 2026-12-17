import { request } from '../utils/request'
import type { PageResult } from './user'

export interface FamilyInfo {
  id: string
  familyName: string
  ownerId: string
  ownerNickname: string | null
  inviteCode: string
  /** 状态：1 正常，0 解散 */
  status: number
  memberCount: number
  createdAt: string | null
}

export interface FamilyMemberInfo {
  id: string
  userId: string
  username: string | null
  nickname: string | null
  avatar: string | null
  role: string
  status: number
  joinedAt: string | null
}

export interface FamilyQuery {
  page?: number
  size?: number
  keyword?: string
}

export function fetchFamilies(params: FamilyQuery) {
  return request<PageResult<FamilyInfo>>({
    url: '/families',
    method: 'get',
    params,
  })
}

export function createFamily(familyName: string) {
  return request<FamilyInfo>({
    url: '/families',
    method: 'post',
    data: { familyName },
  })
}

export function renameFamily(id: string, familyName: string) {
  return request<FamilyInfo>({
    url: `/families/${id}`,
    method: 'put',
    data: { familyName },
  })
}

export function dissolveFamily(id: string) {
  return request<void>({
    url: `/families/${id}`,
    method: 'delete',
  })
}

export function fetchFamilyMembers(id: string) {
  return request<FamilyMemberInfo[]>({
    url: `/families/${id}/members`,
    method: 'get',
  })
}

export function addFamilyMember(id: string, userId: string) {
  return request<FamilyMemberInfo>({
    url: `/families/${id}/members`,
    method: 'post',
    data: { userId },
  })
}
