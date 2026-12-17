import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import DishManagementView from '../views/DishManagementView.vue'
import RecipeManagementView from '../views/RecipeManagementView.vue'
import IngredientManagementView from '../views/IngredientManagementView.vue'
import FamilyManagementView from '../views/FamilyManagementView.vue'
import UserManagementView from '../views/UserManagementView.vue'
import LoginView from '../views/LoginView.vue'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { title: '登录', public: true },
    },
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', name: 'dashboard', component: DashboardView, meta: { title: '首页概览' } },
    { path: '/dishes', name: 'dishes', component: DishManagementView, meta: { title: '菜品管理' } },
    { path: '/recipes', name: 'recipes', component: RecipeManagementView, meta: { title: '菜谱管理' } },
    { path: '/ingredients', name: 'ingredients', component: IngredientManagementView, meta: { title: '食材管理' } },
    { path: '/families', name: 'families', component: FamilyManagementView, meta: { title: '家庭管理' } },
    { path: '/users', name: 'users', component: UserManagementView, meta: { title: '用户管理' } },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (to.meta.public) {
    return authStore.isAuthenticated && to.path === '/login' ? '/dashboard' : true
  }

  if (!authStore.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (!authStore.user) {
    try {
      await authStore.loadCurrentUser()
    } catch {
      authStore.clearAccessToken()
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  }

  return true
})

export default router
