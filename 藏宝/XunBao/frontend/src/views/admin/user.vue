<template>
  <div class="admin-user-container">
    <div class="page-header">
      <h2>用户管理</h2>
      <div class="header-actions">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索用户名/昵称"
          style="width: 200px"
          clearable
          @keyup.enter="searchUsers"
        >
          <template #append>
            <el-button @click="searchUsers">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
        <el-button type="primary" @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-table
        :data="userList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" width="180">
          <template #default="{ row }">
            {{ row.email || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="130">
          <template #default="{ row }">
            {{ row.phone || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="等级/积分" width="150">
          <template #default="{ row }">
            <el-tag size="small">Lv.{{ row.level }}</el-tag>
            <span style="margin-left: 8px">{{ row.points }}分</span>
          </template>
        </el-table-column>
        <el-table-column label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleTagType(row.role)" size="small">
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '正常' : '已禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="注册时间" width="180">
          <template #default="{ row }">
            {{ row.createdTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewUser(row)">
              详情
            </el-button>
            <el-button type="warning" link size="small" @click="editUser(row)">
              编辑
            </el-button>
            <el-button
              :type="row.status === 1 ? 'danger' : 'success'"
              link
              size="small"
              @click="toggleUserStatus(row)"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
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
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="用户名">
          <el-input v-model="formData.username" disabled />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="formData.role" placeholder="请选择角色">
            <el-option label="普通用户" :value="0" />
            <el-option label="审核员" :value="2" />
            <el-option label="管理员" :value="1" />
            <el-option label="超级管理员" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="积分" prop="points">
          <el-input-number v-model="formData.points" :min="0" :max="999999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailVisible"
      title="用户详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="detailUser">
        <el-descriptions-item label="ID">{{ detailUser.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ detailUser.username }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ detailUser.nickname || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ detailUser.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ detailUser.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="等级">Lv.{{ detailUser.level }}</el-descriptions-item>
        <el-descriptions-item label="积分">{{ detailUser.points }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ getRoleText(detailUser.role) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailUser.status === 1 ? 'success' : 'danger'" size="small">
            {{ detailUser.status === 1 ? '正常' : '已禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否认证">
          <el-tag :type="detailUser.isVerified ? 'success' : 'info'" size="small">
            {{ detailUser.isVerified ? '已认证' : '未认证' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发布藏宝数" :span="2">
          {{ detailUser.createdTreasureCount || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="发现藏宝数">{{ detailUser.foundTreasureCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="获得徽章数">{{ detailUser.badgeCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="粉丝数">{{ detailUser.followerCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="关注数">{{ detailUser.followingCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ detailUser.createdTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="最后登录">{{ detailUser.lastLoginTime || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const searchKeyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const userList = ref<any[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('编辑用户')
const formRef = ref<FormInstance>()
const detailUser = ref<any>(null)

const formData = reactive({
  id: 0,
  username: '',
  nickname: '',
  email: '',
  phone: '',
  role: 0,
  status: 1,
  points: 0
})

const rules: FormRules = {
  nickname: [
    { min: 2, max: 50, message: '昵称长度在2-50个字符之间', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const getRoleText = (role: number) => {
  const texts: Record<number, string> = {
    0: '普通用户',
    1: '管理员',
    2: '审核员',
    3: '超级管理员'
  }
  return texts[role] || '未知'
}

const getRoleTagType = (role: number) => {
  const types: Record<number, string> = {
    0: 'info',
    1: 'danger',
    2: 'warning',
    3: 'danger'
  }
  return types[role] || 'info'
}

const loadUserList = async () => {
  loading.value = true
  try {
    // 模拟数据
    userList.value = [
      {
        id: 1,
        username: 'admin',
        nickname: '系统管理员',
        avatar: '',
        email: 'admin@example.com',
        phone: '13800138000',
        level: 20,
        points: 50000,
        role: 3,
        status: 1,
        createdTime: '2024-01-01 00:00:00',
        isVerified: true,
        createdTreasureCount: 0,
        foundTreasureCount: 0,
        badgeCount: 0,
        followerCount: 0,
        followingCount: 0,
        lastLoginTime: '2024-01-15 10:00:00'
      },
      {
        id: 2,
        username: 'hunter001',
        nickname: '寻宝达人',
        avatar: '',
        email: 'hunter001@example.com',
        phone: '13800138001',
        level: 15,
        points: 35000,
        role: 0,
        status: 1,
        createdTime: '2024-01-02 08:30:00',
        isVerified: true,
        createdTreasureCount: 32,
        foundTreasureCount: 156,
        badgeCount: 8,
        followerCount: 892,
        followingCount: 45,
        lastLoginTime: '2024-01-15 09:30:00'
      },
      {
        id: 3,
        username: 'user002',
        nickname: '普通用户',
        avatar: '',
        email: '',
        phone: '13800138002',
        level: 5,
        points: 3500,
        role: 0,
        status: 0,
        createdTime: '2024-01-05 14:20:00',
        isVerified: false,
        createdTreasureCount: 2,
        foundTreasureCount: 8,
        badgeCount: 2,
        followerCount: 5,
        followingCount: 12,
        lastLoginTime: '2024-01-10 16:45:00'
      }
    ]
    total.value = 3
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const searchUsers = () => {
  page.value = 1
  loadUserList()
}

const refreshList = () => {
  searchKeyword.value = ''
  page.value = 1
  loadUserList()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadUserList()
}

const handleCurrentChange = (val: number) => {
  page.value = val
  loadUserList()
}

const viewUser = (row: any) => {
  detailUser.value = row
  detailVisible.value = true
}

const editUser = (row: any) => {
  dialogTitle.value = '编辑用户'
  formData.id = row.id
  formData.username = row.username
  formData.nickname = row.nickname || ''
  formData.email = row.email || ''
  formData.phone = row.phone || ''
  formData.role = row.role
  formData.status = row.status
  formData.points = row.points || 0
  dialogVisible.value = true
}

const toggleUserStatus = async (row: any) => {
  const action = row.status === 1 ? '禁用' : '启用'
  await ElMessageBox.confirm(`确定要${action}该用户吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  row.status = row.status === 1 ? 0 : 1
  ElMessage.success(`已${action}用户`)
}

const submitForm = async () => {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      // 模拟提交
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success('保存成功')
      dialogVisible.value = false
      loadUserList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      submitLoading.value = false
    }
  })
}

onMounted(() => {
  loadUserList()
})
</script>

<style lang="scss" scoped>
.admin-user-container {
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
