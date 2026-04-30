<template>
  <div class="audit-container">
    <div class="page-header">
      <h2>藏宝审核</h2>
      <div class="header-actions">
        <el-select v-model="statusFilter" placeholder="筛选状态" style="width: 150px" @change="handleFilterChange">
          <el-option label="全部" :value="undefined" />
          <el-option label="待审核" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已拒绝" :value="3" />
        </el-select>
        <el-button type="primary" @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-table
        :data="auditList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="封面" width="100">
          <template #default="{ row }">
            <div class="table-image">
              <img
                v-if="row.images?.length"
                :src="row.images[0]?.thumbnailUrl || row.images[0]?.imageUrl"
                :alt="row.title"
              />
              <div class="no-image" v-else>
                <el-icon><Picture /></el-icon>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="发布者" width="120">
          <template #default="{ row }">
            {{ row.publisher?.nickname || row.publisher?.username || '未知' }}
          </template>
        </el-table-column>
        <el-table-column label="难度" width="100">
          <template #default="{ row }">
            <el-rate v-model="row.difficulty" disabled :max="5" />
          </template>
        </el-table-column>
        <el-table-column prop="address" label="位置" min-width="150" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" width="180">
          <template #default="{ row }">
            {{ row.createdTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <template v-if="row.status === 1">
              <el-button type="success" link size="small" @click="approveTreasure(row)">
                通过
              </el-button>
              <el-button type="danger" link size="small" @click="rejectTreasure(row)">
                拒绝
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
      title="藏宝详情"
      width="800px"
      top="5vh"
    >
      <div v-if="currentTreasure">
        <div class="detail-images" v-if="currentTreasure.images?.length">
          <el-image
            v-for="(img, idx) in currentTreasure.images"
            :key="idx"
            :src="img.imageUrl || img.thumbnailUrl"
            :preview-src-list="currentTreasure.images.map((i: any) => i.imageUrl || i.thumbnailUrl)"
            fit="cover"
            class="detail-image"
          />
        </div>

        <el-descriptions :column="2" border class="detail-info">
          <el-descriptions-item label="标题" :span="2">
            {{ currentTreasure.title }}
          </el-descriptions-item>
          <el-descriptions-item label="发布者">
            {{ currentTreasure.publisher?.nickname || currentTreasure.publisher?.username }}
          </el-descriptions-item>
          <el-descriptions-item label="提交时间">
            {{ currentTreasure.createdTime || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="难度">
            <el-rate v-model="currentTreasure.difficulty" disabled :max="5" />
          </el-descriptions-item>
          <el-descriptions-item label="地形">
            <el-rate v-model="currentTreasure.terrain" disabled :max="5" />
          </el-descriptions-item>
          <el-descriptions-item label="类型">{{ getTypeText(currentTreasure.treasureType) }}</el-descriptions-item>
          <el-descriptions-item label="大小">{{ getSizeText(currentTreasure.sizeType) }}</el-descriptions-item>
          <el-descriptions-item label="位置" :span="2">
            {{ currentTreasure.address || '未知' }}
            <span v-if="currentTreasure.latitude && currentTreasure.longitude" class="coordinates">
              ({{ currentTreasure.latitude }}, {{ currentTreasure.longitude }})
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">
            {{ currentTreasure.description || '暂无' }}
          </el-descriptions-item>
          <el-descriptions-item label="提示" :span="2">
            {{ currentTreasure.hints || '暂无' }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="clues-section" v-if="currentTreasure.clues?.length">
          <h3>线索列表</h3>
          <div v-for="(clue, idx) in currentTreasure.clues" :key="idx" class="clue-item">
            <div class="clue-header">
              <span class="clue-level">第 {{ clue.level }} 层</span>
              <el-tag size="small">{{ getVerifyTypeText(clue.verifyType) }}</el-tag>
            </div>
            <div class="clue-content">{{ clue.content }}</div>
            <div class="clue-extra" v-if="clue.verifyType === 1">
              坐标: {{ clue.latitude }}, {{ clue.longitude }}
            </div>
            <div class="clue-extra" v-if="clue.verifyType === 3">
              答案: {{ clue.answer }}
            </div>
          </div>
        </div>

        <el-form label-width="80px" class="audit-form">
          <el-form-item label="审核意见">
            <el-input
              v-model="auditComment"
              type="textarea"
              :rows="3"
              placeholder="请输入审核意见（选填）"
              :maxlength="500"
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <template v-if="currentTreasure?.status === 1">
          <el-button type="success" @click="doApprove" :loading="auditLoading">
            通过审核
          </el-button>
          <el-button type="danger" @click="doReject" :loading="auditLoading">
            拒绝审核
          </el-button>
        </template>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const auditLoading = ref(false)
const statusFilter = ref<number | undefined>(undefined)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const auditList = ref<any[]>([])
const detailVisible = ref(false)
const currentTreasure = ref<any>(null)
const auditComment = ref('')

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '草稿',
    1: '待审核',
    2: '已通过',
    3: '已拒绝',
    5: '已下线'
  }
  return texts[status] || '未知'
}

const getStatusTagType = (status: number) => {
  const types: Record<number, string> = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger',
    5: 'info'
  }
  return types[status] || 'info'
}

const getTypeText = (type: number) => {
  const texts: Record<number, string> = {
    1: '传统藏宝',
    2: '谜题藏宝',
    3: '多阶段藏宝',
    4: '活动藏宝',
    5: '虚拟藏宝'
  }
  return texts[type] || '未知'
}

const getSizeText = (size: number) => {
  const texts: Record<number, string> = {
    1: '微型',
    2: '小型',
    3: '常规',
    4: '大型',
    5: '其他'
  }
  return texts[size] || '未知'
}

const getVerifyTypeText = (type: number) => {
  const texts: Record<number, string> = {
    1: 'GPS位置',
    2: '二维码',
    3: '密码/答案'
  }
  return texts[type] || '未知'
}

const loadAuditList = async () => {
  loading.value = true
  try {
    // 模拟数据
    auditList.value = [
      {
        id: 1,
        title: '市中心公园宝藏探索',
        images: [],
        publisher: { nickname: '寻宝达人', username: 'hunter001' },
        difficulty: 3,
        terrain: 2,
        treasureType: 1,
        sizeType: 3,
        address: '北京市朝阳区奥林匹克公园',
        latitude: 39.992216,
        longitude: 116.399517,
        description: '这是一个测试藏宝，位于奥林匹克公园内。',
        hints: '在大树旁边',
        status: 1,
        createdTime: '2024-01-15 10:30:00',
        clues: [
          { level: 1, content: '从南门进入，向左走50米', verifyType: 1, latitude: 39.992216, longitude: 116.399517 }
        ]
      },
      {
        id: 2,
        title: '老城区胡同探秘',
        images: [],
        publisher: { nickname: '探险者', username: 'explorer' },
        difficulty: 4,
        terrain: 3,
        treasureType: 3,
        sizeType: 2,
        address: '北京市东城区南锣鼓巷',
        latitude: 39.944813,
        longitude: 116.403497,
        description: '多阶段藏宝，需要逐步解开线索。',
        hints: '',
        status: 2,
        createdTime: '2024-01-14 14:20:00',
        clues: [
          { level: 1, content: '找到胡同口的石碑', verifyType: 1, latitude: 39.944813, longitude: 116.403497 },
          { level: 2, content: '答案是「北京」', verifyType: 3, answer: '北京' }
        ]
      },
      {
        id: 3,
        title: '违规内容测试',
        images: [],
        publisher: { nickname: '测试用户', username: 'testuser' },
        difficulty: 1,
        terrain: 1,
        treasureType: 1,
        sizeType: 1,
        address: '测试地址',
        latitude: 0,
        longitude: 0,
        description: '这是一个违规的藏宝描述...',
        hints: '',
        status: 3,
        createdTime: '2024-01-13 09:15:00',
        clues: []
      }
    ]
    total.value = 3
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const handleFilterChange = () => {
  page.value = 1
  loadAuditList()
}

const refreshList = () => {
  page.value = 1
  loadAuditList()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadAuditList()
}

const handleCurrentChange = (val: number) => {
  page.value = val
  loadAuditList()
}

const viewDetail = (row: any) => {
  currentTreasure.value = row
  auditComment.value = ''
  detailVisible.value = true
}

const approveTreasure = (row: any) => {
  viewDetail(row)
}

const rejectTreasure = (row: any) => {
  viewDetail(row)
}

const doApprove = async () => {
  await ElMessageBox.confirm('确定要通过此藏宝的审核吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  })

  auditLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('审核通过')
    detailVisible.value = false
    loadAuditList()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    auditLoading.value = false
  }
}

const doReject = async () => {
  await ElMessageBox.confirm('确定要拒绝此藏宝的审核吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  auditLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('已拒绝')
    detailVisible.value = false
    loadAuditList()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    auditLoading.value = false
  }
}

onMounted(() => {
  loadAuditList()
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

.table-image {
  width: 80px;
  height: 60px;
  border-radius: 4px;
  overflow: hidden;
  background: #f5f7fa;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .no-image {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #c0c4cc;
  }
}

.detail-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;

  .detail-image {
    width: 120px;
    height: 90px;
    border-radius: 4px;
    overflow: hidden;
  }
}

.detail-info {
  margin-bottom: 20px;

  .coordinates {
    margin-left: 8px;
    font-size: 12px;
    color: #909399;
  }
}

.clues-section {
  margin-bottom: 20px;

  h3 {
    font-size: 16px;
    margin: 0 0 12px 0;
    padding-left: 8px;
    border-left: 3px solid #409eff;
  }

  .clue-item {
    background: #f5f7fa;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 12px;

    .clue-header {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;

      .clue-level {
        font-weight: 600;
        color: #409eff;
      }
    }

    .clue-content {
      font-size: 14px;
      color: #606266;
      margin-bottom: 8px;
    }

    .clue-extra {
      font-size: 12px;
      color: #909399;
    }
  }
}

.audit-form {
  padding-top: 16px;
  border-top: 1px solid #eee;
}
</style>
