import {
  Bowl,
  Collection,
  House,
  KnifeFork,
  Avatar,
} from '@element-plus/icons-vue'
import type { Component } from 'vue'

export interface ManagementColumn {
  key: string
  label: string
  minWidth?: number
}

export interface ManagementPageConfig {
  title: string
  subtitle: string
  icon: Component
  columns: ManagementColumn[]
  rows: Record<string, string>[]
}

export const managementPages: Record<string, ManagementPageConfig> = {
  dishes: {
    title: '菜品管理',
    subtitle: '维护家宴菜品信息，整理每一道熟悉的家常味道。',
    icon: KnifeFork,
    columns: [
      { key: 'name', label: '菜品名称', minWidth: 170 },
      { key: 'category', label: '菜品分类', minWidth: 120 },
      { key: 'difficulty', label: '制作难度', minWidth: 110 },
      { key: 'cookTime', label: '制作时间', minWidth: 110 },
      { key: 'author', label: '创建人', minWidth: 120 },
      { key: 'status', label: '状态', minWidth: 100 },
    ],
    rows: [
      { name: '红烧肉', category: '家常热菜', difficulty: '中等', cookTime: '60 分钟', author: '王阿姨', status: '已发布' },
      { name: '清蒸鲈鱼', category: '家常热菜', difficulty: '简单', cookTime: '25 分钟', author: '李叔叔', status: '已发布' },
      { name: '香菇青菜', category: '素食时蔬', difficulty: '简单', cookTime: '15 分钟', author: '陈女士', status: '已发布' },
      { name: '桂花糯米藕', category: '甜品小食', difficulty: '中等', cookTime: '90 分钟', author: '王阿姨', status: '草稿' },
    ],
  },
  recipes: {
    title: '菜谱管理',
    subtitle: '浏览与整理家庭菜谱，记录菜品背后的做法与心得。',
    icon: Collection,
    columns: [
      { key: 'name', label: '菜谱名称', minWidth: 190 },
      { key: 'dish', label: '关联菜品', minWidth: 150 },
      { key: 'servings', label: '参考份量', minWidth: 110 },
      { key: 'updatedAt', label: '最近更新', minWidth: 130 },
      { key: 'author', label: '整理人', minWidth: 120 },
      { key: 'status', label: '状态', minWidth: 100 },
    ],
    rows: [
      { name: '外婆的红烧肉做法', dish: '红烧肉', servings: '4 人份', updatedAt: '2025-05-18', author: '王阿姨', status: '已发布' },
      { name: '清蒸鱼火候笔记', dish: '清蒸鲈鱼', servings: '3 人份', updatedAt: '2025-05-16', author: '李叔叔', status: '已发布' },
      { name: '春日蔬菜搭配', dish: '香菇青菜', servings: '2 人份', updatedAt: '2025-05-12', author: '陈女士', status: '草稿' },
    ],
  },
  ingredients: {
    title: '食材管理',
    subtitle: '汇总菜谱常用食材与分类，为家庭备餐提供清晰参考。',
    icon: Bowl,
    columns: [
      { key: 'name', label: '食材名称', minWidth: 160 },
      { key: 'category', label: '食材分类', minWidth: 130 },
      { key: 'unit', label: '常用单位', minWidth: 110 },
      { key: 'recipes', label: '关联菜谱', minWidth: 130 },
      { key: 'updatedAt', label: '最近更新', minWidth: 130 },
      { key: 'status', label: '状态', minWidth: 100 },
    ],
    rows: [
      { name: '五花肉', category: '肉禽蛋类', unit: '克', recipes: '3 道菜谱', updatedAt: '2025-05-18', status: '使用中' },
      { name: '鲈鱼', category: '水产海鲜', unit: '条', recipes: '2 道菜谱', updatedAt: '2025-05-16', status: '使用中' },
      { name: '香菇', category: '菌菇豆制品', unit: '朵', recipes: '5 道菜谱', updatedAt: '2025-05-12', status: '使用中' },
      { name: '桂花', category: '调味与辅料', unit: '克', recipes: '1 道菜谱', updatedAt: '2025-05-08', status: '使用中' },
    ],
  },
  families: {
    title: '家庭管理',
    subtitle: '查看家庭空间与成员概况，了解家庭菜单的协作情况。',
    icon: House,
    columns: [
      { key: 'name', label: '家庭名称', minWidth: 170 },
      { key: 'owner', label: '家庭创建人', minWidth: 140 },
      { key: 'members', label: '家庭成员', minWidth: 110 },
      { key: 'dishes', label: '收录菜品', minWidth: 110 },
      { key: 'createdAt', label: '创建时间', minWidth: 130 },
      { key: 'status', label: '状态', minWidth: 100 },
    ],
    rows: [
      { name: '王家小院', owner: '王阿姨', members: '6 位成员', dishes: '28 道', createdAt: '2025-03-12', status: '正常' },
      { name: '李家饭桌', owner: '李叔叔', members: '4 位成员', dishes: '16 道', createdAt: '2025-04-02', status: '正常' },
      { name: '陈家的厨房', owner: '陈女士', members: '3 位成员', dishes: '12 道', createdAt: '2025-04-21', status: '正常' },
    ],
  },
  users: {
    title: '用户管理',
    subtitle: '查看平台用户基础信息与账号状态。',
    icon: Avatar,
    columns: [
      { key: 'name', label: '用户昵称', minWidth: 150 },
      { key: 'phone', label: '联系方式', minWidth: 150 },
      { key: 'family', label: '所属家庭', minWidth: 150 },
      { key: 'joinedAt', label: '注册时间', minWidth: 130 },
      { key: 'role', label: '账号角色', minWidth: 110 },
      { key: 'status', label: '状态', minWidth: 100 },
    ],
    rows: [
      { name: '王阿姨', phone: '138****2086', family: '王家小院', joinedAt: '2025-03-12', role: '家庭管理员', status: '正常' },
      { name: '李叔叔', phone: '139****5112', family: '李家饭桌', joinedAt: '2025-04-02', role: '家庭管理员', status: '正常' },
      { name: '陈女士', phone: '186****3068', family: '陈家的厨房', joinedAt: '2025-04-21', role: '家庭成员', status: '正常' },
      { name: '周先生', phone: '137****7021', family: '王家小院', joinedAt: '2025-05-06', role: '家庭成员', status: '待确认' },
    ],
  },
}
