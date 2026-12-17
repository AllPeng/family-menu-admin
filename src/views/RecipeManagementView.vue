<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Delete, Plus, Search } from '@element-plus/icons-vue'
import {
  createRecipe,
  deleteRecipe,
  fetchRecipeDetail,
  fetchRecipes,
  updateRecipe,
  type RecipeDetailInfo,
  type RecipeInfo,
  type RecipePayload,
} from '../api/recipe'
import { fetchDishes, type DishInfo } from '../api/dish'

interface StepForm {
  title: string
  content: string
  duration?: number
}

interface IngredientForm {
  ingredientName: string
  ingredientKey: string
  amount?: number
  unit: string
  isEssential: boolean
  remark: string
}

interface RecipeForm {
  dishId: string
  name: string
  description: string
  difficulty: number
  prepTime?: number
  cookTime?: number
  baseServings: number
  status: number
  steps: StepForm[]
  ingredients: IngredientForm[]
}

const difficultyLabels: Record<number, string> = { 1: '简单', 2: '中等', 3: '困难' }
const difficultyTypes: Record<number, 'success' | 'warning' | 'danger'> = {
  1: 'success',
  2: 'warning',
  3: 'danger',
}
const statusLabels: Record<number, string> = { 0: '草稿', 1: '已发布', 2: '已下架' }
const statusTypes: Record<number, 'success' | 'warning' | 'info'> = {
  0: 'warning',
  1: 'success',
  2: 'info',
}

const loading = ref(false)
const keyword = ref('')
const statusFilter = ref<number | undefined>(undefined)
const recipes = ref<RecipeInfo[]>([])
const pagination = reactive({ current: 1, size: 10, total: 0 })

const detailDrawerVisible = ref(false)
const detailLoading = ref(false)
const recipeDetail = ref<RecipeDetailInfo | null>(null)

const dialogVisible = ref(false)
const submitting = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref<FormInstance>()
const dishOptions = ref<DishInfo[]>([])
const form = reactive<RecipeForm>(createEmptyForm())

const rules: FormRules = {
  dishId: [{ required: true, message: '请选择关联菜品', trigger: 'change' }],
  name: [{ required: true, message: '请输入菜谱名称', trigger: 'blur' }],
}

function createEmptyForm(): RecipeForm {
  return {
    dishId: '',
    name: '',
    description: '',
    difficulty: 1,
    prepTime: undefined,
    cookTime: undefined,
    baseServings: 2,
    status: 1,
    steps: [{ title: '', content: '', duration: undefined }],
    ingredients: [{ ingredientName: '', ingredientKey: '', amount: undefined, unit: 'g', isEssential: true, remark: '' }],
  }
}

async function loadRecipes() {
  loading.value = true
  try {
    const trimmedKeyword = keyword.value.trim()
    const page = await fetchRecipes({
      page: pagination.current,
      size: pagination.size,
      keyword: trimmedKeyword || undefined,
      status: statusFilter.value,
    })
    recipes.value = page.records
    pagination.total = page.total
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.current = 1
  loadRecipes()
}

function handleReset() {
  keyword.value = ''
  statusFilter.value = undefined
  pagination.current = 1
  loadRecipes()
}

function handlePageChange(page: number) {
  pagination.current = page
  loadRecipes()
}

async function loadDishOptions() {
  try {
    const page = await fetchDishes({ page: 1, size: 100 })
    dishOptions.value = page.records
  } catch {
    // 错误提示已由请求拦截器统一处理
  }
}

async function openDetail(row: RecipeInfo) {
  detailDrawerVisible.value = true
  detailLoading.value = true
  recipeDetail.value = null
  try {
    recipeDetail.value = await fetchRecipeDetail(row.id)
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    detailLoading.value = false
  }
}

async function openCreate() {
  editingId.value = null
  await loadDishOptions()
  Object.assign(form, createEmptyForm())
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

async function openEdit(row: RecipeInfo) {
  try {
    const detail = await fetchRecipeDetail(row.id)
    await loadDishOptions()
    editingId.value = row.id
    const { recipe } = detail
    Object.assign(form, {
      dishId: recipe.dishId,
      name: recipe.name,
      description: recipe.description ?? '',
      difficulty: recipe.difficulty,
      prepTime: recipe.prepTime ?? undefined,
      cookTime: recipe.cookTime ?? undefined,
      baseServings: recipe.baseServings,
      status: recipe.status,
      steps: detail.steps.length
        ? detail.steps.map((step) => ({
            title: step.title ?? '',
            content: step.content,
            duration: step.duration ?? undefined,
          }))
        : [{ title: '', content: '', duration: undefined }],
      ingredients: detail.ingredients.length
        ? detail.ingredients.map((ingredient) => ({
            ingredientName: ingredient.ingredientName,
            ingredientKey: ingredient.ingredientKey ?? '',
            amount: ingredient.amount ?? undefined,
            unit: ingredient.unit,
            isEssential: ingredient.isEssential !== 0,
            remark: ingredient.remark ?? '',
          }))
        : [{ ingredientName: '', ingredientKey: '', amount: undefined, unit: 'g', isEssential: true, remark: '' }],
    } as RecipeForm)
    dialogVisible.value = true
    formRef.value?.clearValidate()
  } catch {
    // 错误提示已由请求拦截器统一处理
  }
}

function addStep() {
  form.steps.push({ title: '', content: '', duration: undefined })
}

function removeStep(index: number) {
  form.steps.splice(index, 1)
}

function addIngredient() {
  form.ingredients.push({
    ingredientName: '',
    ingredientKey: '',
    amount: undefined,
    unit: 'g',
    isEssential: true,
    remark: '',
  })
}

function removeIngredient(index: number) {
  form.ingredients.splice(index, 1)
}

function buildPayload(): RecipePayload {
  return {
    dishId: form.dishId,
    name: form.name.trim(),
    description: form.description.trim() || null,
    difficulty: form.difficulty,
    prepTime: form.prepTime ?? null,
    cookTime: form.cookTime ?? null,
    baseServings: form.baseServings,
    status: form.status,
    steps: form.steps.map((step) => ({
      title: step.title.trim() || null,
      content: step.content.trim(),
      duration: step.duration ?? null,
    })),
    ingredients: form.ingredients.map((ingredient) => ({
      ingredientName: ingredient.ingredientName.trim(),
      ingredientKey: ingredient.ingredientKey.trim() || null,
      amount: ingredient.amount ?? null,
      unit: ingredient.unit.trim(),
      isEssential: ingredient.isEssential ? 1 : 0,
      remark: ingredient.remark.trim() || null,
    })),
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const invalidSteps = form.steps.some((step) => !step.content.trim())
  const invalidIngredients = form.ingredients.some(
    (ingredient) => !ingredient.ingredientName.trim() || !ingredient.unit.trim(),
  )
  if (invalidSteps || invalidIngredients) {
    ElMessage.warning('请补全步骤说明以及食材名称与单位')
    return
  }

  submitting.value = true
  try {
    if (editingId.value) {
      await updateRecipe(editingId.value, buildPayload())
      ElMessage.success('菜谱已更新')
    } else {
      await createRecipe(buildPayload())
      ElMessage.success('菜谱已创建')
    }
    dialogVisible.value = false
    loadRecipes()
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    submitting.value = false
  }
}

async function handleDelete(row: RecipeInfo) {
  try {
    await ElMessageBox.confirm(`确定删除菜谱「${row.name}」吗？关联的步骤和食材也会一并删除。`, '删除菜谱', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }

  try {
    await deleteRecipe(row.id)
    ElMessage.success('菜谱已删除')
    if (recipes.value.length === 1 && pagination.current > 1) {
      pagination.current -= 1
    }
    loadRecipes()
  } catch {
    // 错误提示已由请求拦截器统一处理
  }
}

function formatDuration(row: RecipeInfo) {
  const prep = row.prepTime ?? 0
  const cook = row.cookTime ?? 0
  const total = prep + cook
  return total > 0 ? `${total} 分钟` : '—'
}

function formatDateTime(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 16) : '—'
}

onMounted(loadRecipes)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="page-eyebrow">FAMILY MENU · MANAGEMENT</div>
        <h1>菜谱管理</h1>
        <p>浏览与整理家庭菜谱，记录菜品背后的做法与心得。</p>
      </div>
      <div class="management-count">
        <span>共 {{ pagination.total }} 份菜谱</span>
      </div>
    </div>

    <div class="section-card">
      <div class="management-toolbar">
        <div class="list-heading">
          <strong>菜谱列表</strong>
          <span>共 {{ pagination.total }} 条</span>
        </div>
        <div class="toolbar-actions">
          <el-input
            v-model="keyword"
            placeholder="搜索菜谱名称 / 简介"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-select v-model="statusFilter" placeholder="全部状态" clearable class="status-select">
            <el-option label="草稿" :value="0" />
            <el-option label="已发布" :value="1" />
            <el-option label="已下架" :value="2" />
          </el-select>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" plain :icon="Plus" @click="openCreate">新增菜谱</el-button>
        </div>
      </div>

      <div class="table-wrap">
        <el-table v-if="recipes.length" v-loading="loading" :data="recipes" class="data-table">
          <el-table-column prop="name" label="菜谱名称" min-width="180" />
          <el-table-column label="关联菜品" min-width="130">
            <template #default="{ row }">{{ row.dishName || '—' }}</template>
          </el-table-column>
          <el-table-column label="难度" min-width="90">
            <template #default="{ row }">
              <el-tag
                class="status-tag"
                :type="difficultyTypes[row.difficulty]"
                effect="light"
                size="small"
              >
                {{ difficultyLabels[row.difficulty] ?? '—' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="参考份量" min-width="100">
            <template #default="{ row }">{{ row.baseServings }} 人份</template>
          </el-table-column>
          <el-table-column label="制作时间" min-width="110">
            <template #default="{ row }">{{ formatDuration(row) }}</template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                class="status-tag"
                :type="statusTypes[row.status]"
                effect="light"
                size="small"
              >
                {{ statusLabels[row.status] ?? '—' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="最近更新" min-width="150">
            <template #default="{ row }">{{ formatDateTime(row.updatedAt) }}</template>
          </el-table-column>
          <el-table-column label="操作" min-width="180" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openDetail(row)">查看</el-button>
              <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-else v-loading="loading" class="management-empty">
          {{ loading ? '加载中…' : '暂无菜谱数据，点击右上角「新增菜谱」开始创建' }}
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

    <el-drawer
      v-model="detailDrawerVisible"
      :title="recipeDetail ? recipeDetail.recipe.name : '菜谱详情'"
      size="520px"
    >
      <div v-loading="detailLoading" class="detail-body">
        <template v-if="recipeDetail">
          <div class="detail-summary">
            <div class="detail-tags">
              <el-tag class="status-tag" :type="statusTypes[recipeDetail.recipe.status]" effect="light" size="small">
                {{ statusLabels[recipeDetail.recipe.status] }}
              </el-tag>
              <el-tag class="status-tag" :type="difficultyTypes[recipeDetail.recipe.difficulty]" effect="light" size="small">
                {{ difficultyLabels[recipeDetail.recipe.difficulty] }}
              </el-tag>
            </div>
            <p>{{ recipeDetail.recipe.description || '暂无简介' }}</p>
            <div class="detail-meta">
              <span>关联菜品：{{ recipeDetail.recipe.dishName || '—' }}</span>
              <span>参考份量：{{ recipeDetail.recipe.baseServings }} 人份</span>
              <span>制作时间：{{ formatDuration(recipeDetail.recipe) }}</span>
            </div>
          </div>

          <h3 class="detail-title">食材清单</h3>
          <div v-if="recipeDetail.ingredients.length" class="detail-card">
            <div v-for="ingredient in recipeDetail.ingredients" :key="ingredient.id" class="ingredient-line">
              <span class="ingredient-name">
                {{ ingredient.ingredientName }}
                <em v-if="ingredient.isEssential === 0">可选</em>
              </span>
              <span class="ingredient-amount">
                {{ ingredient.amount ?? '适量' }} {{ ingredient.unit }}
              </span>
            </div>
          </div>
          <div v-else class="management-empty">暂无食材信息</div>

          <h3 class="detail-title">制作步骤</h3>
          <div v-if="recipeDetail.steps.length" class="detail-steps">
            <div v-for="step in recipeDetail.steps" :key="step.id" class="step-line">
              <span class="step-no">{{ step.stepNo }}</span>
              <div>
                <strong v-if="step.title">{{ step.title }}</strong>
                <p>{{ step.content }}</p>
                <small v-if="step.duration">预计 {{ step.duration }} 分钟</small>
              </div>
            </div>
          </div>
          <div v-else class="management-empty">暂无步骤信息</div>
        </template>
      </div>
    </el-drawer>

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑菜谱' : '新增菜谱'"
      width="760px"
      top="6vh"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <div class="form-grid">
          <el-form-item label="所属菜品" prop="dishId">
            <el-select v-model="form.dishId" placeholder="请选择菜品" filterable>
              <el-option v-for="dish in dishOptions" :key="dish.id" :label="dish.name" :value="dish.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="菜谱名称" prop="name">
            <el-input v-model="form.name" maxlength="100" placeholder="例如：外婆的红烧肉做法" />
          </el-form-item>
          <el-form-item label="难度" prop="difficulty">
            <el-select v-model="form.difficulty">
              <el-option label="简单" :value="1" />
              <el-option label="中等" :value="2" />
              <el-option label="困难" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select v-model="form.status">
              <el-option label="草稿" :value="0" />
              <el-option label="已发布" :value="1" />
              <el-option label="已下架" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="参考份量" prop="baseServings">
            <el-input-number v-model="form.baseServings" :min="1" :max="50" />
          </el-form-item>
          <el-form-item label="准备时间" prop="prepTime">
            <el-input-number v-model="form.prepTime" :min="0" :max="1440" placeholder="分钟" />
          </el-form-item>
          <el-form-item label="烹饪时间" prop="cookTime">
            <el-input-number v-model="form.cookTime" :min="0" :max="1440" placeholder="分钟" />
          </el-form-item>
        </div>
        <el-form-item label="菜谱简介" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="2"
            maxlength="1000"
            show-word-limit
            placeholder="菜谱背景、口味特点等"
          />
        </el-form-item>

        <div class="form-section">
          <div class="form-section-head">
            <strong>食材清单</strong>
            <el-button link type="primary" :icon="Plus" @click="addIngredient">添加食材</el-button>
          </div>
          <div v-for="(ingredient, index) in form.ingredients" :key="`ingredient-${index}`" class="dynamic-row">
            <el-input v-model="ingredient.ingredientName" placeholder="食材名称" class="grow" />
            <el-input v-model="ingredient.ingredientKey" placeholder="标准名（选填）" class="grow" />
            <el-input-number v-model="ingredient.amount" :min="0" :precision="2" :controls="false" placeholder="用量" class="amount-input" />
            <el-input v-model="ingredient.unit" placeholder="单位" class="unit-input" />
            <el-checkbox v-model="ingredient.isEssential">必需</el-checkbox>
            <el-button circle text type="danger" :icon="Delete" @click="removeIngredient(index)" />
          </div>
        </div>

        <div class="form-section">
          <div class="form-section-head">
            <strong>制作步骤</strong>
            <el-button link type="primary" :icon="Plus" @click="addStep">添加步骤</el-button>
          </div>
          <div v-for="(step, index) in form.steps" :key="`step-${index}`" class="step-row">
            <span class="step-index">{{ index + 1 }}</span>
            <div class="step-fields">
              <el-input v-model="step.title" maxlength="100" placeholder="步骤标题（选填）" />
              <el-input
                v-model="step.content"
                type="textarea"
                :rows="2"
                placeholder="步骤说明（必填）"
              />
              <el-input-number v-model="step.duration" :min="0" :max="1440" placeholder="预计耗时（分钟，选填）" />
            </div>
            <el-button circle text type="danger" :icon="Delete" @click="removeStep(index)" />
          </div>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingId ? '保存修改' : '创建菜谱' }}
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

.detail-body {
  min-height: 200px;
}

.detail-summary p {
  margin: 10px 0;
  color: #5d6d63;
  font-size: 13px;
  line-height: 1.7;
}

.detail-tags {
  display: flex;
  gap: 8px;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  color: #8e9991;
  font-size: 12px;
}

.detail-title {
  margin: 22px 0 10px;
  color: #33433a;
  font-size: 14px;
  font-weight: 600;
}

.detail-card {
  padding: 6px 14px;
  background: #f7f9f6;
  border: 1px solid #ebf0ea;
  border-radius: 12px;
}

.ingredient-line {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  color: #4b5b51;
  font-size: 13px;
  border-bottom: 1px dashed #e5ebe4;
}

.ingredient-line:last-child {
  border-bottom: none;
}

.ingredient-name em {
  margin-left: 6px;
  color: #a0a9a2;
  font-size: 11px;
  font-style: normal;
}

.ingredient-amount {
  color: #5d8064;
}

.detail-steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-line {
  display: flex;
  gap: 12px;
}

.step-no {
  display: grid;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  place-items: center;
  color: #ffffff;
  background: #5d8064;
  border-radius: 50%;
  font-size: 12px;
}

.step-line strong {
  color: #33433a;
  font-size: 13px;
}

.step-line p {
  margin: 4px 0;
  color: #5d6d63;
  font-size: 13px;
  line-height: 1.6;
}

.step-line small {
  color: #a0a9a2;
  font-size: 11px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;
}

.form-grid :deep(.el-select),
.form-grid :deep(.el-input-number) {
  width: 100%;
}

.form-section {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px dashed #e5ebe4;
}

.form-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.form-section-head strong {
  color: #33433a;
  font-size: 13px;
  font-weight: 600;
}

.dynamic-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.dynamic-row .grow {
  flex: 1;
}

.dynamic-row .amount-input {
  width: 100px;
}

.dynamic-row .unit-input {
  width: 78px;
}

.step-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
}

.step-index {
  display: grid;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  margin-top: 5px;
  place-items: center;
  color: #5d8064;
  background: #edf3ee;
  border-radius: 50%;
  font-size: 12px;
}

.step-fields {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
}

.step-fields :deep(.el-input-number) {
  width: 180px;
}
</style>
