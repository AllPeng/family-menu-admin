<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import {
  createDish,
  deleteDish,
  fetchDishes,
  updateDish,
  type DishInfo,
  type DishPayload,
} from '../api/dish'

interface DishForm {
  name: string
  category: string
  description: string
  coverUrl: string
  sort: number
  status: number
}

const loading = ref(false)
const keyword = ref('')
const statusFilter = ref<number | undefined>(undefined)
const dishes = ref<DishInfo[]>([])
const pagination = reactive({ current: 1, size: 10, total: 0 })

const dialogVisible = ref(false)
const submitting = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref<FormInstance>()
const form = reactive<DishForm>({
  name: '',
  category: '',
  description: '',
  coverUrl: '',
  sort: 0,
  status: 1,
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入菜品名称', trigger: 'blur' }],
}

async function loadDishes() {
  loading.value = true
  try {
    const trimmedKeyword = keyword.value.trim()
    const page = await fetchDishes({
      page: pagination.current,
      size: pagination.size,
      keyword: trimmedKeyword || undefined,
      status: statusFilter.value,
    })
    dishes.value = page.records
    pagination.total = page.total
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.current = 1
  loadDishes()
}

function handleReset() {
  keyword.value = ''
  statusFilter.value = undefined
  pagination.current = 1
  loadDishes()
}

function handlePageChange(page: number) {
  pagination.current = page
  loadDishes()
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', category: '', description: '', coverUrl: '', sort: 0, status: 1 })
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

function openEdit(row: DishInfo) {
  editingId.value = row.id
  Object.assign(form, {
    name: row.name,
    category: row.category ?? '',
    description: row.description ?? '',
    coverUrl: row.coverUrl ?? '',
    sort: row.sort,
    status: row.status,
  })
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

function toPayload(): DishPayload {
  return {
    name: form.name.trim(),
    category: form.category.trim() || null,
    description: form.description.trim() || null,
    coverUrl: form.coverUrl.trim() || null,
    sort: form.sort,
    status: form.status,
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    if (editingId.value) {
      await updateDish(editingId.value, toPayload())
      ElMessage.success('菜品已更新')
    } else {
      await createDish(toPayload())
      ElMessage.success('菜品已创建')
    }
    dialogVisible.value = false
    loadDishes()
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    submitting.value = false
  }
}

async function handleDelete(row: DishInfo) {
  try {
    await ElMessageBox.confirm(`确定删除菜品「${row.name}」吗？`, '删除菜品', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }

  try {
    await deleteDish(row.id)
    ElMessage.success('菜品已删除')
    if (dishes.value.length === 1 && pagination.current > 1) {
      pagination.current -= 1
    }
    loadDishes()
  } catch {
    // 错误提示已由请求拦截器统一处理
  }
}

function formatDateTime(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 16) : '—'
}

onMounted(loadDishes)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="page-eyebrow">FAMILY MENU · MANAGEMENT</div>
        <h1>菜品管理</h1>
        <p>维护家宴菜品信息，整理每一道熟悉的家常味道。</p>
      </div>
      <div class="management-count">
        <span>共 {{ pagination.total }} 道菜品</span>
      </div>
    </div>

    <div class="section-card">
      <div class="management-toolbar">
        <div class="list-heading">
          <strong>菜品列表</strong>
          <span>共 {{ pagination.total }} 条</span>
        </div>
        <div class="toolbar-actions">
          <el-input
            v-model="keyword"
            placeholder="搜索菜品名称 / 分类"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-select v-model="statusFilter" placeholder="全部状态" clearable class="status-select">
            <el-option label="已上架" :value="1" />
            <el-option label="已下架" :value="0" />
          </el-select>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" plain :icon="Plus" @click="openCreate">新增菜品</el-button>
        </div>
      </div>

      <div class="table-wrap">
        <el-table v-if="dishes.length" v-loading="loading" :data="dishes" class="data-table">
          <el-table-column prop="name" label="菜品名称" min-width="150" />
          <el-table-column label="菜品分类" min-width="120">
            <template #default="{ row }">{{ row.category || '—' }}</template>
          </el-table-column>
          <el-table-column prop="description" label="菜品简介" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">{{ row.description || '—' }}</template>
          </el-table-column>
          <el-table-column prop="sort" label="排序" min-width="80" />
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                class="status-tag"
                :type="row.status === 1 ? 'success' : 'info'"
                effect="light"
                size="small"
              >
                {{ row.status === 1 ? '已上架' : '已下架' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="最近更新" min-width="150">
            <template #default="{ row }">{{ formatDateTime(row.updatedAt ?? row.createdAt) }}</template>
          </el-table-column>
          <el-table-column label="操作" min-width="140" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-else v-loading="loading" class="management-empty">
          {{ loading ? '加载中…' : '暂无菜品数据，点击右上角「新增菜品」开始添加' }}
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

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑菜品' : '新增菜品'"
      width="540px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="菜品名称" prop="name">
          <el-input v-model="form.name" maxlength="100" placeholder="例如：红烧肉" />
        </el-form-item>
        <el-form-item label="菜品分类" prop="category">
          <el-input v-model="form.category" maxlength="50" placeholder="例如：家常热菜" />
        </el-form-item>
        <el-form-item label="菜品简介" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="一句话介绍这道菜"
          />
        </el-form-item>
        <el-form-item label="封面地址" prop="coverUrl">
          <el-input v-model="form.coverUrl" maxlength="500" placeholder="图片地址，可选" />
        </el-form-item>
        <el-form-item label="排序值" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">上架</el-radio>
            <el-radio :value="0">下架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingId ? '保存修改' : '创建菜品' }}
        </el-button>
      </template>
    </el-dialog>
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
  flex-wrap: wrap;
}

.toolbar-actions .el-input {
  width: 220px;
}

.status-select {
  width: 120px;
}
</style>
