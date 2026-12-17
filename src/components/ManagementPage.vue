<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import type { ManagementColumn } from '../config/management'

const props = defineProps<{
  title: string
  subtitle: string
  icon: object
  columns: ManagementColumn[]
  rows: Record<string, string>[]
}>()

const keyword = ref('')
const filteredRows = computed(() => {
  const query = keyword.value.trim().toLocaleLowerCase()
  if (!query) return props.rows

  return props.rows.filter((row) =>
    props.columns.some((column) => row[column.key]?.toLocaleLowerCase().includes(query)),
  )
})

function statusType(status: string) {
  if (['已发布', '使用中', '正常'].includes(status)) return 'success'
  if (['草稿', '待确认'].includes(status)) return 'warning'
  return 'info'
}
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="page-eyebrow">FAMILY MENU · MANAGEMENT</div>
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>
      </div>
      <div class="management-count">
        <el-icon><component :is="icon" /></el-icon>
        <span>{{ rows.length }} 项记录</span>
      </div>
    </div>

    <div class="section-card">
      <div class="management-toolbar">
        <div class="list-heading">
          <strong>信息列表</strong>
          <span>共 {{ filteredRows.length }} 条</span>
        </div>
        <el-input v-model="keyword" placeholder="搜索当前列表" clearable>
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>
      <div class="table-wrap">
        <el-table v-if="filteredRows.length" :data="filteredRows" class="data-table">
          <el-table-column
            v-for="column in columns"
            :key="column.key"
            :prop="column.key"
            :label="column.label"
            :min-width="column.minWidth ?? 110"
          >
            <template v-if="column.key === 'status'" #default="{ row }">
              <el-tag class="status-tag" :type="statusType(row.status)" effect="light" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <div v-else class="management-empty">没有找到匹配的信息</div>
      </div>
      <div class="pagination-row">
        <span>展示 {{ filteredRows.length }} 项基础信息</span>
        <el-pagination
          v-if="filteredRows.length > 8"
          background
          layout="prev, pager, next"
          :total="filteredRows.length"
          :page-size="8"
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

.list-heading {
  display: flex;
  align-items: baseline;
  gap: 9px;
}

.list-heading strong {
  color: #38483e;
  font-size: 13px;
  font-weight: 600;
}

.list-heading span {
  color: #a0a9a2;
  font-size: 10px;
}
</style>
