<template>
  <div class="audit-container">
    <div class="page-header">
      <h2>徽章管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          新增徽章
        </el-button>
        <el-button type="primary" @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-table
        :data="badgeList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="名称" width="150">
          <template #default="{ row }">
            {{ row.name }}
          </template>
        </el-table-column>
        <el-table-column label="描述" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.description }}
          </template>
        </el-table-column>
        <el-table-column label="稀有度" width="150">
          <template #default="{ row }">
            <el-rate v-model="row.rarity" disabled :max="5" />
          </template>
        </el-table-column>
        <el-table-column label="积分奖励" width="120">
          <template #default="{ row }">
            <el-tag type="warning" size="small">+{{ row.pointsReward }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="解锁条件" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.unlockCondition || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="获取人数" width="100">
          <template #default="{ row }">
            {{ row.unlockCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="editBadge(row)">
              编辑
            </el-button>
            <el-button :type="row.status === 1 ? 'danger' : 'success'" link size="small" @click="toggleStatus(row)">
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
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
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="徽章名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入徽章名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="2"
            placeholder="请输入徽章描述"
          />
        </el-form-item>
        <el-form-item label="稀有度" prop="rarity">
          <el-rate v-model="formData.rarity" :max="5" />
        </el-form-item>
        <el-form-item label="积分奖励" prop="pointsReward">
          <el-input-number v-model="formData.pointsReward" :min="0" :max="10000" />
        </el-form-item>
        <el-form-item label="解锁条件" prop="unlockCondition">
          <el-input
            v-model="formData.unlockCondition"
            placeholder="例如：累计找到10个藏宝"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const badgeList = ref<any[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增徽章')
const formRef = ref<FormInstance>()

const formData = reactive({
  id: 0,
  name: '',
  description: '',
  rarity: 1,
  pointsReward: 50,
  unlockCondition: '',
  status: 1
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入徽章名称', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入徽章描述', trigger: 'blur' }
  ]
}

const loadBadgeList = async () => {
  loading.value = true
  try {
    badgeList.value = [
      {
        id: 1,
        name: '初次寻宝',
        description: '完成第一次寻宝',
        rarity: 1,
        pointsReward: 50,
        unlockCondition: '完成第一次寻宝',
        status: 1,
        unlockCount: 156
      },
      {
        id: 2,
        name: '探险家',
        description: '累计找到10个藏宝',
        rarity: 2,
        pointsReward: 100,
        unlockCondition: '累计找到10个藏宝',
        status: 1,
        unlockCount: 89
      },
      {
        id: 3,
        name: '藏宝大师',
        description: '发布50个藏宝',
        rarity: 3,
        pointsReward: 200,
        unlockCondition: '发布50个藏宝',
        status: 1,
        unlockCount: 23
      },
      {
        id: 4,
        name: '连续签到30天',
        description: '连续签到30天',
        rarity: 4,
        pointsReward: 300,
        unlockCondition: '连续签到30天',
        status: 0,
        unlockCount: 0
      }
    ]
    total.value = 4
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const refreshList = () => {
  page.value = 1
  loadBadgeList()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadBadgeList()
}

const handleCurrentChange = (val: number) => {
  page.value = val
  loadBadgeList()
}

const openCreateDialog = () => {
  dialogTitle.value = '新增徽章'
  formData.id = 0
  formData.name = ''
  formData.description = ''
  formData.rarity = 1
  formData.pointsReward = 50
  formData.unlockCondition = ''
  formData.status = 1
  dialogVisible.value = true
}

const editBadge = (row: any) => {
  dialogTitle.value = '编辑徽章'
  formData.id = row.id
  formData.name = row.name
  formData.description = row.description
  formData.rarity = row.rarity
  formData.pointsReward = row.pointsReward
  formData.unlockCondition = row.unlockCondition || ''
  formData.status = row.status
  dialogVisible.value = true
}

const toggleStatus = async (row: any) => {
  const action = row.status === 1 ? '禁用' : '启用'
  await ElMessageBox.confirm(`确定要${action}此徽章吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  row.status = row.status === 1 ? 0 : 1
  ElMessage.success(`已${action}`)
}

const submitForm = async () => {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success('保存成功')
      dialogVisible.value = false
      loadBadgeList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      submitLoading.value = false
    }
  })
}

onMounted(() => {
  loadBadgeList()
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
</style>
