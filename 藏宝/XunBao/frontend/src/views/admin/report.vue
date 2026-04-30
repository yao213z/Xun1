<template>
  <div class="audit-container">
    <div class="page-header">
      <h2>举报管理</h2>
      <div class="header-actions">
        <el-select v-model="statusFilter" placeholder="筛选状态" style="width: 150px" @change="handleFilterChange">
          <el-option label="全部" :value="undefined" />
          <el-option label="待处理" :value="0" />
          <el-option label="已处理" :value="1" />
          <el-option label="已驳回" :value="2" />
        </el-select>
        <el-button type="primary" @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-table
        :data="reportList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="举报类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ getReportTypeText(row.reportType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="举报者" width="120">
          <template #default="{ row }">
            {{ row.reporter?.nickname || row.reporter?.username || '未知' }}
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="举报原因" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="举报时间" width="180">
          <template #default="{ row }">
            {{ row.createdTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <template v-if="row.status === 0">
              <el-button type="success" link size="small" @click="handleReport(row, 1)">
                确认处理
              </el-button>
              <el-button type="warning" link size="small" @click="handleReport(row, 2)">
                驳回
              </el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </div>

    <el-dialog
      v-model="detailVisible"
      title="举报详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="currentReport">
        <el-descriptions-item label="举报ID">{{ currentReport.id }}</el-descriptions-item>
        <el-descriptions-item label="举报类型">{{ getReportTypeText(currentReport.reportType) }}</el-descriptions-item>
        <el-descriptions-item label="举报者">{{ currentReport.reporter?.nickname || currentReport.reporter?.username }}</el-descriptions-item>
        <el-descriptions-item label="被举报者">{{ currentReport.targetUser?.nickname || currentReport.targetUser?.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="举报原因">{{ currentReport.reason || '无' }}</el-descriptions-item>
        <el-descriptions-item label="详细描述">{{ currentReport.description || '无' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentReport.status)" size="small">
            {{ getStatusText(currentReport.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="举报时间">{{ currentReport.createdTime }}</el-descriptions-item>
      </el-descriptions>

      <el-form label-width="80px" class="handle-form" style="margin-top: 20px">
        <el-form-item label="处理备注">
          <el-input
            v-model="handleRemark"
            type="textarea"
            :rows="2"
            placeholder="请输入处理备注"
            :maxlength="500"
          />
        </el-form-item>
      </el-form>

      <template #footer v-if="currentReport?.status === 0">
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="success" @click="doHandle(1)" :loading="handleLoading">确认处理</el-button>
        <el-button type="warning" @click="doHandle(2)" :loading="handleLoading">驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const handleLoading = ref(false)
const statusFilter = ref<number | undefined>(undefined)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const reportList = ref<any[]>([])
const detailVisible = ref(false)
const currentReport = ref<any>(null)
const handleRemark = ref('')

const getReportTypeText = (type: number) => {
  const texts: Record<number, string> = {
    1: '举报用户',
    2: '举报藏宝',
    3: '举报动态',
    4: '举报评论'
  }
  return texts[type] || '未知'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '待处理',
    1: '已处理',
    2: '已驳回'
  }
  return texts[status] || '未知'
}

const getStatusTagType = (status: number) => {
  const types: Record<number, string> = {
    0: 'warning',
    1: 'success',
    2: 'info'
  }
  return types[status] || 'info'
}

const loadReportList = async () => {
  loading.value = true
  try {
    reportList.value = [
      {
        id: 1,
        reportType: 3,
        reporter: { nickname: '举报人A', username: 'reporter1' },
        targetUser: { nickname: '被举报人B', username: 'target1' },
        reason: '发布违规内容',
        description: '该用户发布的动态包含违规内容，请求删除。',
        status: 0,
        createdTime: '2024-01-15 14:30:00'
      },
      {
        id: 2,
        reportType: 2,
        reporter: { nickname: '举报人C', username: 'reporter2' },
        targetUser: { nickname: '藏宝者D', username: 'target2' },
        reason: '藏宝位置不存在',
        description: '该藏宝的位置信息有误，无法找到。',
        status: 1,
        createdTime: '2024-01-14 10:20:00'
      }
    ]
    total.value = 2
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const handleFilterChange = () => {
  page.value = 1
  loadReportList()
}

const refreshList = () => {
  page.value = 1
  loadReportList()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadReportList()
}

const handleCurrentChange = (val: number) => {
  page.value = val
  loadReportList()
}

const viewDetail = (row: any) => {
  currentReport.value = row
  handleRemark.value = ''
  detailVisible.value = true
}

const handleReport = (row: any, status: number) => {
  viewDetail(row)
}

const doHandle = async (status: number) => {
  const action = status === 1 ? '确认处理' : '驳回'
  await ElMessageBox.confirm(`确定要${action}此举报吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  handleLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('处理成功')
    detailVisible.value = false
    loadReportList()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    handleLoading.value = false
  }
}

onMounted(() => {
  loadReportList()
})
</script>

<style lang="scss" scoped>
.audit-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h2 {
    margin: 0;
    font-size: 20px;
    color: #303133;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }
}

.content-wrapper {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
}

.handle-form {
  padding-top: 16px;
  border-top: 1px solid #eee;
}
</style>
