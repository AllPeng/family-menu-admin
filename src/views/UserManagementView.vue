<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { createUser, fetchUsers } from '../api/user'
import type { UserInfo } from '../api/auth'

const loading = ref(false)
const keyword = ref('')
const users = ref<UserInfo[]>([])
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0,
})

const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  username: '',
  nickname: '',
  password: '',
  phone: '',
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入登录账号', trigger: 'blur' },
    { min: 3, max: 50, message: '账号长度需在 3-50 之间', trigger: 'blur' },
  ],
  nickname: [{ required: true, message: '请输入用户昵称', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入初始密码', trigger: 'blur' },
    { min: 6, max: 50, message: '密码长度需在 6-50 之间', trigger: 'blur' },
  ],
  phone: [{ pattern: /^$|^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }],
}

async function loadUsers() {
  loading.value = true
  try {
    const trimmedKeyword = keyword.value.trim()
    const page = await fetchUsers({
      page: pagination.current,
      size: pagination.size,
      keyword: trimmedKeyword || undefined,
    })
    users.value = page.records
    pagination.total = page.total
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.current = 1
  loadUsers()
}

function handleReset() {
  keyword.value = ''
  pagination.current = 1
  loadUsers()
}

function handlePageChange(page: number) {
  pagination.current = page
  loadUsers()
}

function openCreate() {
  Object.assign(form, { username: '', nickname: '', password: '', phone: '' })
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    await createUser({
      username: form.username.trim(),
      password: form.password,
      nickname: form.nickname.trim(),
      phone: form.phone.trim() || undefined,
    })
    ElMessage.success('用户已创建')
    dialogVisible.value = false
    pagination.current = 1
    loadUsers()
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    submitting.value = false
  }
}

function formatDateTime(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 16) : '—'
}

onMounted(loadUsers)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="page-eyebrow">FAMILY MENU · MANAGEMENT</div>
        <h1>用户管理</h1>
        <p>查看平台用户基础信息与账号状态，由管理员统一创建后台账号。</p>
      </div>
      <div class="management-count">
        <span>共 {{ pagination.total }} 位用户</span>
      </div>
    </div>

    <div class="section-card">
      <div class="management-toolbar">
        <div class="list-heading">
          <strong>用户列表</strong>
          <span>共 {{ pagination.total }} 条</span>
        </div>
        <div class="user-toolbar-actions">
          <el-input
            v-model="keyword"
            placeholder="搜索账号 / 昵称 / 手机号"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" plain :icon="Plus" @click="openCreate">新增用户</el-button>
        </div>
      </div>

      <div class="table-wrap">
        <el-table v-if="users.length" v-loading="loading" :data="users" class="data-table">
          <el-table-column prop="nickname" label="用户昵称" min-width="140" />
          <el-table-column prop="username" label="登录账号" min-width="140" />
          <el-table-column label="角色" min-width="100">
            <template #default="{ row }">
              <el-tag
                class="status-tag"
                :type="row.role === 'ADMIN' ? 'warning' : 'info'"
                effect="light"
                size="small"
              >
                {{ row.role === 'ADMIN' ? '管理员' : '普通用户' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="手机号" min-width="140">
            <template #default="{ row }">{{ row.phone || '—' }}</template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                class="status-tag"
                :type="row.status === 1 ? 'success' : 'info'"
                effect="light"
                size="small"
              >
                {{ row.status === 1 ? '正常' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="最近登录" min-width="160">
            <template #default="{ row }">{{ formatDateTime(row.lastLoginAt) }}</template>
          </el-table-column>
          <el-table-column label="创建时间" min-width="160">
            <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
          </el-table-column>
        </el-table>
        <div v-else v-loading="loading" class="management-empty">
          {{ loading ? '加载中…' : '暂无用户数据，点击右上角「新增用户」开始添加' }}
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

    <el-dialog v-model="dialogVisible" title="新增用户" width="520px" destroy-on-close>
      <p class="dialog-tip">新建账号默认为普通用户，仅可在小程序端登录，不可登录后台管理。</p>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="登录账号" prop="username">
          <el-input v-model="form.username" maxlength="50" placeholder="3-50 位账号名，用于小程序登录关联" />
        </el-form-item>
        <el-form-item label="用户昵称" prop="nickname">
          <el-input v-model="form.nickname" maxlength="50" placeholder="展示名称" />
        </el-form-item>
        <el-form-item label="初始密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            maxlength="50"
            show-password
            autocomplete="new-password"
            placeholder="6-50 位，创建后请告知用户及时修改"
          />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" maxlength="11" placeholder="可选，11 位手机号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">创建用户</el-button>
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

.user-toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.user-toolbar-actions .el-input {
  width: 240px;
}

.dialog-tip {
  margin: 0 0 16px;
  padding: 9px 12px;
  color: #69816e;
  background: #edf3ee;
  border-radius: 8px;
  font-size: 12px;
}
</style>
