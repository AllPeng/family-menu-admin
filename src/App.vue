<script setup lang="ts">
import {
  ArrowDown,
  Bell,
  Bowl,
  Calendar,
  CaretRight,
  ChatDotRound,
  Collection,
  DataAnalysis,
  Expand,
  Fold,
  House,
  KnifeFork,
  Avatar,
  SwitchButton,
  User,
  UserFilled,
} from '@element-plus/icons-vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from './stores/app'
import { useAuthStore } from './stores/auth'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const menuGroups = [
  {
    label: '工作台',
    items: [{ title: '首页概览', path: '/dashboard', icon: DataAnalysis }],
  },
  {
    label: '内容管理',
    items: [
      { title: '菜品管理', path: '/dishes', icon: KnifeFork },
      { title: '菜谱管理', path: '/recipes', icon: Collection },
      { title: '食材管理', path: '/ingredients', icon: Bowl },
    ],
  },
  {
    label: '家庭与成员',
    items: [
      { title: '家庭管理', path: '/families', icon: House },
      { title: '用户管理', path: '/users', icon: Avatar },
    ],
  },
]

const pageTitle = computed(() => String(route.meta.title ?? '首页概览'))

async function handleLogout() {
  authStore.logout()
  await router.replace('/login')
}
</script>

<template>
  <RouterView v-if="route.meta.public" />

  <div v-else class="admin-shell" :class="{ 'is-collapsed': appStore.sidebarCollapsed }">
    <aside class="sidebar">
      <RouterLink class="brand" to="/dashboard">
        <span class="brand-mark"><KnifeFork /></span>
        <span v-if="!appStore.sidebarCollapsed" class="brand-copy">
          <strong>家宴</strong>
          <small>FAMILY MENU</small>
        </span>
      </RouterLink>

      <div v-if="!appStore.sidebarCollapsed" class="workspace-label">管理后台</div>
      <el-menu
        class="side-menu"
        :default-active="route.path"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        router
      >
        <template v-for="group in menuGroups" :key="group.label">
          <div v-if="!appStore.sidebarCollapsed" class="menu-group-label">
            {{ group.label }}
          </div>
          <el-menu-item v-for="item in group.items" :key="item.path" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
        </template>
      </el-menu>

      <div v-if="!appStore.sidebarCollapsed" class="sidebar-note">
        <div class="sidebar-note-icon"><ChatDotRound /></div>
        <strong>让每一餐都有温度</strong>
        <span>用心记录家的味道</span>
      </div>
      <div class="sidebar-footer">
        <span v-if="!appStore.sidebarCollapsed">家宴管理平台 · v1.0</span>
        <span v-else class="sidebar-footer-mark">FM</span>
      </div>
    </aside>

    <div class="main-column">
      <header class="topbar">
        <div class="topbar-start">
          <el-button class="collapse-button" text circle aria-label="切换侧边栏" @click="appStore.toggleSidebar">
            <el-icon><Expand v-if="appStore.sidebarCollapsed" /><Fold v-else /></el-icon>
          </el-button>
          <div class="breadcrumb">
            <span>家宴管理</span>
            <el-icon><CaretRight /></el-icon>
            <strong>{{ pageTitle }}</strong>
          </div>
        </div>
        <div class="topbar-actions">
          <el-button class="topbar-icon-button" text circle aria-label="日历">
            <el-icon><Calendar /></el-icon>
          </el-button>
          <el-badge is-dot class="notification-badge">
            <el-button class="topbar-icon-button" text circle aria-label="通知">
              <el-icon><Bell /></el-icon>
            </el-button>
          </el-badge>
          <div class="topbar-divider"></div>
          <el-dropdown>
            <button class="profile-button" type="button">
              <el-avatar :size="34" class="profile-avatar"><el-icon><UserFilled /></el-icon></el-avatar>
              <span class="profile-copy">
                <strong>{{ authStore.user?.nickname ?? '管理员' }}</strong>
                <small>{{ authStore.user?.username ?? '平台管理者' }}</small>
              </span>
              <el-icon class="profile-chevron"><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item><el-icon><User /></el-icon>账号信息</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="page-content">
        <RouterView />
      </main>
      <footer class="content-footer">© 2025 家宴 Family Menu <span>用心记录家的味道</span></footer>
    </div>
  </div>
</template>
