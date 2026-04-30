<template>
  <div class="profile-container">
    <el-card shadow="hover">
      <template #header>
        <span class="card-title">个人信息</span>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="头像">
          <el-upload
            class="avatar-uploader"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            accept="image/*"
            :before-upload="beforeAvatarUpload"
            :on-success="handleAvatarSuccess"
          >
            <el-avatar v-if="formData.avatar" :size="80" :src="formData.avatar" />
            <div v-else class="avatar-placeholder">
              <el-icon size="40"><Plus /></el-icon>
              <span>上传头像</span>
            </div>
          </el-upload>
        </el-form-item>

        <el-form-item label="用户名">
          <el-input v-model="formData.username" disabled />
          <span class="form-tip">用户名不可修改</span>
        </el-form-item>

        <el-form-item label="昵称" prop="nickname">
          <el-input
            v-model="formData.nickname"
            placeholder="请输入昵称"
            :maxlength="50"
          />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="formData.email"
            placeholder="请输入邮箱"
            :maxlength="100"
          />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="formData.phone"
            placeholder="请输入手机号"
            :maxlength="20"
          />
        </el-form-item>

        <el-form-item label="性别">
          <el-radio-group v-model="formData.gender">
            <el-radio :value="0">保密</el-radio>
            <el-radio :value="1">男</el-radio>
            <el-radio :value="2">女</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="出生日期">
          <el-date-picker
            v-model="formData.birthday"
            type="date"
            placeholder="选择出生日期"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
          />
        </el-form-item>

        <el-form-item label="所在城市">
          <el-input
            v-model="formData.city"
            placeholder="请输入所在城市"
            :maxlength="100"
          />
        </el-form-item>

        <el-form-item label="个人简介">
          <el-input
            v-model="formData.bio"
            type="textarea"
            :rows="3"
            placeholder="介绍一下自己吧"
            :maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="saveProfile" :loading="saving">
            保存修改
          </el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" style="margin-top: 16px">
      <template #header>
        <span class="card-title">账号安全</span>
      </template>

      <el-form label-width="100px">
        <el-form-item label="修改密码">
          <el-button type="primary" plain @click="showPasswordDialog">
            修改密码
          </el-button>
        </el-form-item>

        <el-form-item label="账号状态">
          <el-tag :type="userStore.userInfo?.status === 1 ? 'success' : 'danger'">
            {{ userStore.userInfo?.status === 1 ? '正常' : '已禁用' }}
          </el-tag>
        </el-form-item>

        <el-form-item label="注册时间">
          <span>{{ userStore.userInfo?.createdTime }}</span>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog
      v-model="passwordDialogVisible"
      title="修改密码"
      width="400px"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入原密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="changePassword" :loading="passwordSaving">
          确认修改
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { updateProfile, changePassword } from '@/api/user'

const userStore = useUserStore()

const formRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()
const saving = ref(false)
const passwordSaving = ref(false)
const passwordDialogVisible = ref(false)

const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/api/upload/avatar'
const uploadHeaders = {
  Authorization: 'Bearer ' + (localStorage.getItem('token') || '')
}

const formData = reactive({
  username: '',
  avatar: '',
  nickname: '',
  email: '',
  phone: '',
  gender: 0,
  birthday: '',
  city: '',
  bio: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 50, message: '昵称长度在2-50个字符之间', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6-20个字符之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const initFormData = () => {
  if (userStore.userInfo) {
    formData.username = userStore.userInfo.username || ''
    formData.avatar = userStore.userInfo.avatar || ''
    formData.nickname = userStore.userInfo.nickname || ''
    formData.email = userStore.userInfo.email || ''
    formData.phone = userStore.userInfo.phone || ''
    formData.gender = userStore.userInfo.gender ?? 0
    formData.birthday = userStore.userInfo.birthday || ''
    formData.city = userStore.userInfo.city || ''
    formData.bio = userStore.userInfo.bio || ''
  }
}

const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleAvatarSuccess = (response: any) => {
  if (response.data?.url) {
    formData.avatar = response.data.url
    ElMessage.success('头像上传成功')
  }
}

const disabledDate = (time: Date) => {
  return time.getTime() > Date.now()
}

const saveProfile = async () => {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return

    saving.value = true
    try {
      await updateProfile(formData)
      ElMessage.success('保存成功')
      await userStore.fetchUserInfo()
      initFormData()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  })
}

const resetForm = () => {
  formRef.value?.resetFields()
  initFormData()
}

const showPasswordDialog = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

const changePassword = async () => {
  await passwordFormRef.value?.validate(async (valid) => {
    if (!valid) return

    passwordSaving.value = true
    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      })
      ElMessage.success('密码修改成功')
      passwordDialogVisible.value = false
    } catch (error: any) {
      ElMessage.error(error.message || '密码修改失败')
    } finally {
      passwordSaving.value = false
    }
  })
}

onMounted(() => {
  initFormData()
})
</script>

<style lang="scss" scoped>
.profile-container {
  padding-bottom: 20px;
}

.card-title {
  font-weight: 600;
  color: #303133;
}

.avatar-uploader {
  :deep(.el-upload) {
    border: 1px dashed #dcdfe6;
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);

    &:hover {
      border-color: #409eff;
    }
  }
}

.avatar-placeholder {
  width: 80px;
  height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;

  span {
    font-size: 12px;
    margin-top: 4px;
  }
}

.form-tip {
  margin-left: 10px;
  font-size: 12px;
  color: #909399;
}
</style>
