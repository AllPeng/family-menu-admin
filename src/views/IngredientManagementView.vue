<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { fetchIngredients, type IngredientInfo } from '../api/ingredient'

const loading = ref(false)
const keyword = ref('')
const ingredients = ref<IngredientInfo[]>([])
const pagination = reactive({ current: 1, size: 10, total: 0 })

async function loadIngredients() {
  loading.value = true
  try {
    const trimmedKeyword = keyword.value.trim()
    const page = await fetchIngredients({
      page: pagination.current,
      size: pagination.size,
      keyword: trimmedKeyword || undefined,
    })
    ingredients.value = page.records
    pagination.total = page.total
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.current = 1
  loadIngredients()
}

function handleReset() {
  keyword.value = ''
  pagination.current = 1
  loadIngredients()
}

function handlePageChange(page: number) {
  pagination.current = page
  loadIngredients()
}

function formatDateTime(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 16) : '—'
}

onMounted(loadIngredients)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="page-eyebrow">FAMILY MENU · MANAGEMENT</div>
        <h1>食材管理</h1>
        <p>汇总菜谱常用食材与单位，为家庭备餐提供清晰参考。</p>
      </div>
      <div class="management-count">
        <span>共 {{ pagination.total }} 种食材</span>
      </div>
    </div>

    <div class="section-card">
      <div class="management-toolbar">
        <div class="list-heading">
          <strong>食材汇总</strong>
          <span>根据菜谱食材自动聚合，共 {{ pagination.total }} 条</span>
        </div>
        <div class="toolbar-actions">
          <el-input
            v-model="keyword"
            placeholder="搜索食材名称"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>

      <div class="table-wrap">
        <el-table v-if="ingredients.length" v-loading="loading" :data="ingredients" class="data-table">
          <el-table-column prop="ingredientName" label="食材名称" min-width="160" />
          <el-table-column prop="ingredientKey" label="标准食材名" min-width="150" />
          <el-table-column label="常用单位" min-width="120">
            <template #default="{ row }">{{ row.units || '—' }}</template>
          </el-table-column>
          <el-table-column label="关联菜谱" min-width="120">
            <template #default="{ row }">{{ row.recipeCount }} 道菜谱</template>
          </el-table-column>
          <el-table-column label="最近更新" min-width="150">
            <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
          </el-table-column>
        </el-table>
        <div v-else v-loading="loading" class="management-empty">
          {{ loading ? '加载中…' : '暂无食材数据，菜谱中添加食材后会自动汇总到这里' }}
        </div>
      </div>

      <div class="pagination-row">
        <span>每页展示 {{ pagination.size }} 条</span>
        <el-pagination
          v-if="pagination.total > 0"
          background
          layout="prev, pager, next"
          :total="pagination.total"
          :page-size="pagination.size"
          :current-page="pagination.current"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.management-count {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  color: #69816e;
  background: #edf3ee;
  border-radius: 8px;
  font-size: 11px;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar-actions .el-input {
  width: 220px;
}
</style>
