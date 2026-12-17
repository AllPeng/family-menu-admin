<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import {
  addFamilyMember,
  createFamily,
  dissolveFamily,
  fetchFamilies,
  fetchFamilyMembers,
  type FamilyInfo,
  type FamilyMemberInfo,
} from '../api/family'
import { fetchUsers } from '../api/user'
import type { UserInfo } from '../api/auth'

const loading = ref(false)
const keyword = ref('')
const families = ref<FamilyInfo[]>([])
const pagination = reactive({ current: 1, size: 10, total: 0 })

const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({ familyName: '' })
const rules: FormRules = {
  familyName: [{ required: true, message: '请输入家庭名称', trigger: 'blur' }],
}

const membersDrawerVisible = ref(false)
const membersLoading = ref(false)
const currentFamily = ref<FamilyInfo | null>(null)
const members = ref<FamilyMemberInfo[]>([])

const addMemberVisible = ref(false)
const addMemberSubmitting = ref(false)
const userOptionsLoading = ref(false)
const userOptions = ref<UserInfo[]>([])
const selectedUserId = ref('')

const roleLabels: Record<string, string> = {
  OWNER: '创建者',
  ADMIN: '管理员',
  MEMBER: '家庭成员',
}

async function loadFamilies() {
  loading.value = true
  try {
    const trimmedKeyword = keyword.value.trim()
    const page = await fetchFamilies({
      page: pagination.current,
      size: pagination.size,
      keyword: trimmedKeyword || undefined,
    })
    families.value = page.records
    pagination.total = page.total
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.current = 1
  loadFamilies()
}

function handleReset() {
  keyword.value = ''
  pagination.current = 1
  loadFamilies()
}

function handlePageChange(page: number) {
  pagination.current = page
  loadFamilies()
}

function openCreate() {
  form.familyName = ''
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

async function handleCreate() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    await createFamily(form.familyName.trim())
    ElMessage.success('家庭已创建')
    dialogVisible.value = false
    pagination.current = 1
    loadFamilies()
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    submitting.value = false
  }
}

async function openMembers(row: FamilyInfo) {
  currentFamily.value = row
  membersDrawerVisible.value = true
  membersLoading.value = true
  members.value = []
  try {
    members.value = await fetchFamilyMembers(row.id)
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    membersLoading.value = false
  }
}

async function openAddMember() {
  selectedUserId.value = ''
  addMemberVisible.value = true
  userOptionsLoading.value = true
  try {
    const page = await fetchUsers({ page: 1, size: 100 })
    userOptions.value = page.records
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    userOptionsLoading.value = false
  }
}

async function handleAddMember() {
  if (!currentFamily.value) return
  if (!selectedUserId.value) {
    ElMessage.warning('请选择要添加的用户')
    return
  }
  addMemberSubmitting.value = true
  try {
    await addFamilyMember(currentFamily.value.id, selectedUserId.value)
    ElMessage.success('成员已添加')
    addMemberVisible.value = false
    openMembers(currentFamily.value)
    loadFamilies()
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    addMemberSubmitting.value = false
  }
}

async function handleDissolve(row: FamilyInfo) {
  try {
    await ElMessageBox.confirm(
      `确定解散家庭「${row.familyName}」吗？解散后所有成员将退出该家庭。`,
      '解散家庭',
      { type: 'warning', confirmButtonText: '解散', cancelButtonText: '取消' },
    )
  } catch {
    return
  }

  try {
    await dissolveFamily(row.id)
    ElMessage.success('家庭已解散')
    if (families.value.length === 1 && pagination.current > 1) {
      pagination.current -= 1
    }
    loadFamilies()
  } catch {
    // 错误提示已由请求拦截器统一处理
  }
}

function formatDateTime(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 16) : '—'
}

onMounted(loadFamilies)
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="page-eyebrow">FAMILY MENU · MANAGEMENT</div>
        <h1>家庭管理</h1>
        <p>查看家庭空间与成员概况，了解家庭菜单的协作情况。</p>
      </div>
      <div class="management-count">
        <span>共 {{ pagination.total }} 个家庭</span>
      </div>
    </div>

    <div class="section-card">
      <div class="management-toolbar">
        <div class="list-heading">
          <strong>家庭列表</strong>
          <span>共 {{ pagination.total }} 条</span>
        </div>
        <div class="toolbar-actions">
          <el-input
            v-model="keyword"
            placeholder="搜索家庭名称 / 邀请码"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" plain :icon="Plus" @click="openCreate">新建家庭</el-button>
        </div>
      </div>

      <div class="table-wrap">
        <el-table v-if="families.length" v-loading="loading" :data="families" class="data-table">
          <el-table-column prop="familyName" label="家庭名称" min-width="160" />
          <el-table-column label="创建人" min-width="120">
            <template #default="{ row }">{{ row.ownerNickname || '—' }}</template>
          </el-table-column>
          <el-table-column label="邀请码" min-width="120">
            <template #default="{ row }">
              <span class="invite-code">{{ row.inviteCode }}</span>
            </template>
          </el-table-column>
          <el-table-column label="成员数" min-width="100">
            <template #default="{ row }">{{ row.memberCount }} 人</template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                class="status-tag"
                :type="row.status === 1 ? 'success' : 'info'"
                effect="light"
                size="small"
              >
                {{ row.status === 1 ? '正常' : '已解散' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" min-width="150">
            <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
          </el-table-column>
          <el-table-column label="操作" min-width="140" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openMembers(row)">成员</el-button>
              <el-button link type="danger" size="small" @click="handleDissolve(row)">解散</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-else v-loading="loading" class="management-empty">
          {{ loading ? '加载中…' : '暂无家庭数据，点击右上角「新建家庭」开始创建' }}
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

    <el-dialog v-model="dialogVisible" title="新建家庭" width="420px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="家庭名称" prop="familyName">
          <el-input
            v-model="form.familyName"
            maxlength="100"
            placeholder="例如：王家小院"
            @keyup.enter="handleCreate"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleCreate">创建家庭</el-button>
      </template>
    </el-dialog>

    <el-drawer
      v-model="membersDrawerVisible"
      :title="`${currentFamily?.familyName ?? ''} · 家庭成员`"
      size="460px"
    >
      <div v-loading="membersLoading" class="member-drawer">
        <div class="member-drawer-actions">
          <el-button type="primary" plain :icon="Plus" size="small" @click="openAddMember">
            添加成员
          </el-button>
        </div>
        <div v-if="members.length" class="member-list">
          <div v-for="member in members" :key="member.id" class="member-item">
            <div class="member-main">
              <strong>{{ member.nickname || member.username || '未知用户' }}</strong>
              <span>{{ member.username || '—' }}</span>
            </div>
            <div class="member-meta">
              <el-tag class="status-tag" effect="light" size="small">
                {{ roleLabels[member.role] ?? member.role }}
              </el-tag>
              <span>加入于 {{ formatDateTime(member.joinedAt) }}</span>
            </div>
          </div>
        </div>
        <div v-else-if="!membersLoading" class="management-empty">暂无家庭成员</div>
      </div>
    </el-drawer>

    <el-dialog v-model="addMemberVisible" title="添加家庭成员" width="420px" destroy-on-close>
      <el-form label-width="72px">
        <el-form-item label="选择用户">
          <el-select
            v-model="selectedUserId"
            filterable
            placeholder="请选择要添加的用户"
            :loading="userOptionsLoading"
            style="width: 100%"
          >
            <el-option
              v-for="user in userOptions"
              :key="user.id"
              :label="`${user.nickname}（${user.username}）`"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addMemberVisible = false">取消</el-button>
        <el-button type="primary" :loading="addMemberSubmitting" @click="handleAddMember">
          添加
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

.invite-code {
  padding: 2px 8px;
  color: #4f7157;
  background: #edf3ee;
  border-radius: 6px;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 12px;
  letter-spacing: 1px;
}

.member-drawer {
  min-height: 160px;
}

.member-drawer-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

.member-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.member-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  background: #f7f9f6;
  border: 1px solid #ebf0ea;
  border-radius: 12px;
}

.member-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.member-main strong {
  color: #33433a;
  font-size: 13px;
  font-weight: 600;
}

.member-main span {
  color: #98a39b;
  font-size: 11px;
}

.member-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  color: #a0a9a2;
  font-size: 10px;
}
</style>
