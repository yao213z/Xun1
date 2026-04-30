<template>
  <div class="log-create-container">
    <div class="page-header">
      <el-page-header @back="goBack">
        <template #content>
          <span class="page-title">发布动态</span>
        </template>
      </el-page-header>
    </div>

    <el-card class="form-card">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="动态类型" prop="logType">
          <el-radio-group v-model="formData.logType">
            <el-radio :value="3">心情吐槽</el-radio>
            <el-radio :value="1">寻宝日志</el-radio>
            <el-radio :value="2">藏宝分享</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="关联藏宝" v-if="formData.logType !== 3">
          <el-autocomplete
            v-model="searchKeyword"
            :fetch-suggestions="searchTreasures"
            placeholder="搜索关联的藏宝"
            @select="selectTreasure"
            style="width: 100%"
          >
            <template #default="{ item }">
              <div class="suggestion-item">
                <span class="title">{{ item.title }}</span>
                <span class="address">{{ item.address }}</span>
              </div>
            </template>
          </el-autocomplete>
          <div class="selected-treasure" v-if="selectedTreasure">
            <el-tag closable @close="clearTreasure">
              {{ selectedTreasure.title }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="动态内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="6"
            placeholder="分享你的故事、心得或吐槽..."
            :maxlength="2000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="添加图片">
          <el-upload
            v-model:file-list="imageList"
            :action="uploadUrl"
            :headers="uploadHeaders"
            list-type="picture-card"
            :limit="9"
            accept="image/*"
            :on-success="handleImageSuccess"
            :on-error="handleImageError"
            :on-remove="handleImageRemove"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">最多上传9张图片，支持jpg、png、gif格式</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="submitting">
            发布动态
          </el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules, UploadUserFile } from 'element-plus'
import { createLog, searchTreasures as apiSearchTreasures } from '@/api/social'

const router = useRouter()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const searchKeyword = ref('')
const selectedTreasure = ref<any>(null)
const imageList = ref<UploadUserFile[]>([])

const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/api/upload/image'
const uploadHeaders = {
  Authorization: 'Bearer ' + (localStorage.getItem('token') || '')
}

const formData = reactive({
  logType: 3,
  content: '',
  targetTreasureId: null as number | null
})

const rules: FormRules = {
  logType: [
    { required: true, message: '请选择动态类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入动态内容', trigger: 'blur' },
    { min: 10, max: 2000, message: '内容长度在10-2000个字符之间', trigger: 'blur' }
  ]
}

const searchTreasures = async (queryString: string, cb: (arg: any) => void) => {
  if (!queryString.trim()) {
    cb([])
    return
  }

  try {
    const res = await apiSearchTreasures(queryString)
    const treasures = res.data || []
    cb(treasures.map((t: any) => ({
      ...t,
      value: t.title
    })))
  } catch (error) {
    cb([])
  }
}

const selectTreasure = (item: any) => {
  selectedTreasure.value = item
  formData.targetTreasureId = item.id
}

const clearTreasure = () => {
  selectedTreasure.value = null
  formData.targetTreasureId = null
  searchKeyword.value = ''
}

const handleImageSuccess = (response: any, file: UploadUserFile) => {
  if (response.data?.url) {
    file.url = response.data.url
  }
}

const handleImageError = () => {
  ElMessage.error('图片上传失败')
}

const handleImageRemove = () => {
  // 图片已移除
}

const submitForm = async () => {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const submitData = {
        ...formData,
        images: imageList.value
          .filter(img => img.url || img.response?.data?.url)
          .map(img => ({
            imageUrl: img.url || img.response?.data?.url,
            thumbnailUrl: img.url || img.response?.data?.url
          }))
      }

      await createLog(submitData)
      ElMessage.success('发布成功！')
      router.push('/log')
    } catch (error: any) {
      ElMessage.error(error.message || '发布失败')
    } finally {
      submitting.value = false
    }
  })
}

const resetForm = () => {
  formRef.value?.resetFields()
  imageList.value = []
  selectedTreasure.value = null
  searchKeyword.value = ''
}

const goBack = () => {
  router.back()
}
</script>

<style lang="scss" scoped>
.log-create-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 20px;
}

.page-header {
  background: #fff;
  border-bottom: 1px solid #eee;

  .page-title {
    font-size: 16px;
    font-weight: 600;
  }
}

.form-card {
  margin: 16px;
}

.selected-treasure {
  margin-top: 12px;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.suggestion-item {
  display: flex;
  flex-direction: column;

  .title {
    font-size: 14px;
    color: #303133;
  }

  .address {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
}
</style>
