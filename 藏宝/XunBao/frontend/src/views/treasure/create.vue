<template>
  <div class="treasure-create-container">
    <div class="page-header">
      <el-page-header @back="goBack">
        <template #content>
          <span class="page-title">发布藏宝</span>
        </template>
      </el-page-header>
    </div>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="treasure-form"
    >
      <el-card class="form-card">
        <template #header>
          <span class="card-title">基本信息</span>
        </template>

        <el-form-item label="藏宝标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入藏宝标题（10-100字）"
            :maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="藏宝描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请描述藏宝信息（50-500字）"
            :maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="藏宝图片">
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
      </el-card>

      <el-card class="form-card">
        <template #header>
          <span class="card-title">位置信息</span>
        </template>

        <el-form-item label="藏宝位置" prop="latitude">
          <div class="location-picker">
            <div id="location-map" class="mini-map" ref="mapRef"></div>
            <div class="location-actions">
              <el-button type="primary" size="small" @click="openLocationPicker">
                <el-icon><Location /></el-icon>
                选择位置
              </el-button>
              <el-button size="small" @click="useCurrentLocation" :loading="locating">
                <el-icon><Compass /></el-icon>
                使用当前位置
              </el-button>
            </div>
          </div>
          <div class="selected-location" v-if="formData.latitude">
            <el-icon color="#409eff"><Location /></el-icon>
            <span>{{ formData.address || '已选择位置' }}</span>
          </div>
        </el-form-item>

        <el-form-item label="地址" prop="address">
          <el-input
            v-model="formData.address"
            placeholder="请输入详细地址（选填）"
            :maxlength="200"
          />
        </el-form-item>

        <el-form-item label="围栏半径">
          <el-select v-model="formData.radius" placeholder="选择验证半径">
            <el-option label="10米" :value="10" />
            <el-option label="20米" :value="20" />
            <el-option label="30米" :value="30" />
            <el-option label="50米" :value="50" />
            <el-option label="100米" :value="100" />
          </el-select>
          <span class="form-tip">用户需要在此半径内才能打卡验证</span>
        </el-form-item>
      </el-card>

      <el-card class="form-card">
        <template #header>
          <span class="card-title">难度与属性</span>
        </template>

        <el-form-item label="难度等级">
          <el-rate
            v-model="formData.difficulty"
            :max="5"
            show-score
            text-color="#ff9900"
            score-template="{value}"
          />
          <div class="rate-labels">
            <span v-for="i in 5" :key="i" class="rate-label">
              {{ ['', '非常简单', '简单', '普通', '困难', '非常困难'][i] }}
            </span>
          </div>
        </el-form-item>

        <el-form-item label="地形难度">
          <el-rate
            v-model="formData.terrain"
            :max="5"
            show-score
            text-color="#ff9900"
            score-template="{value}"
          />
          <div class="rate-labels">
            <span v-for="i in 5" :key="i" class="rate-label">
              {{ ['', '非常平坦', '平坦', '普通', '困难', '非常困难'][i] }}
            </span>
          </div>
        </el-form-item>

        <el-form-item label="藏宝类型">
          <el-select v-model="formData.treasureType" placeholder="选择藏宝类型">
            <el-option label="传统藏宝" :value="1" />
            <el-option label="谜题藏宝" :value="2" />
            <el-option label="多阶段藏宝" :value="3" />
            <el-option label="活动藏宝" :value="4" />
            <el-option label="虚拟藏宝" :value="5" />
          </el-select>
        </el-form-item>

        <el-form-item label="容器大小">
          <el-select v-model="formData.sizeType" placeholder="选择容器大小">
            <el-option label="微型" :value="1" />
            <el-option label="小型" :value="2" />
            <el-option label="常规" :value="3" />
            <el-option label="大型" :value="4" />
            <el-option label="其他" :value="5" />
          </el-select>
        </el-form-item>
      </el-card>

      <el-card class="form-card">
        <template #header>
          <span class="card-title">线索设置（可选）</span>
        </template>

        <div class="clue-list">
          <div class="clue-item" v-for="(clue, index) in formData.clues" :key="index">
            <div class="clue-header">
              <span class="clue-number">第 {{ index + 1 }} 层线索</span>
              <el-button
                type="danger"
                size="small"
                text
                @click="removeClue(index)"
                :disabled="formData.clues.length <= 1"
              >
                删除
              </el-button>
            </div>

            <el-form-item label="线索内容">
              <el-input
                v-model="clue.content"
                type="textarea"
                :rows="2"
                placeholder="请输入线索内容"
                :maxlength="500"
              />
            </el-form-item>

            <el-form-item label="验证方式">
              <el-radio-group v-model="clue.verifyType">
                <el-radio :value="1">GPS位置</el-radio>
                <el-radio :value="2">二维码</el-radio>
                <el-radio :value="3">密码/答案</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="验证参数" v-if="clue.verifyType === 1">
              <div class="gps-verify">
                <el-input v-model="clue.latitude" placeholder="纬度" style="width: 40%" />
                <el-input v-model="clue.longitude" placeholder="经度" style="width: 40%; margin-left: 10px" />
                <el-button
                  type="primary"
                  size="small"
                  @click="setClueToCurrentLocation(index)"
                  style="margin-left: 10px"
                >
                  当前位置
                </el-button>
              </div>
            </el-form-item>

            <el-form-item label="密码/答案" v-if="clue.verifyType === 3">
              <el-input
                v-model="clue.answer"
                placeholder="请输入正确答案"
                :maxlength="100"
              />
            </el-form-item>

            <el-form-item label="解锁方式">
              <el-radio-group v-model="clue.unlockType">
                <el-radio :value="1">自动解锁</el-radio>
                <el-radio :value="2">完成上一线索后</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-divider v-if="index < formData.clues.length - 1" />
          </div>
        </div>

        <el-button type="primary" size="small" text @click="addClue" :disabled="formData.clues.length >= 10">
          <el-icon><Plus /></el-icon>
          添加线索（最多10层）
        </el-button>
      </el-card>

      <el-card class="form-card">
        <template #header>
          <span class="card-title">其他设置</span>
        </template>

        <el-form-item label="提示信息">
          <el-input
            v-model="formData.hints"
            type="textarea"
            :rows="2"
            placeholder="可选的提示信息，帮助寻宝者（选填）"
            :maxlength="500"
          />
        </el-form-item>

        <el-form-item label="二维码验证">
          <el-switch v-model="formData.needsQrCode" />
          <span class="form-tip">开启后，用户需要扫描您在藏宝地点放置的二维码才能确认找到</span>
        </el-form-item>

        <el-form-item label="奖励积分">
          <el-input-number
            v-model="formData.pointsReward"
            :min="0"
            :max="1000"
            :step="10"
          />
          <span class="form-tip">找到此藏宝的用户将获得的积分奖励</span>
        </el-form-item>

        <el-form-item label="发布状态">
          <el-radio-group v-model="publishStatus">
            <el-radio :value="0">保存草稿</el-radio>
            <el-radio :value="1">提交审核</el-radio>
          </el-radio-group>
          <div class="form-desc">
            <el-text size="small">
              保存的草稿可以在"我的藏宝"中继续编辑；提交审核后需要管理员审核通过才能发布
            </el-text>
          </div>
        </el-form-item>
      </el-card>

      <div class="form-actions">
        <el-button @click="resetForm">重置</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ publishStatus === 0 ? '保存草稿' : '提交审核' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, FormInstance, FormRules, UploadUserFile } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useLocationStore } from '@/stores/location'
import { createTreasure, updateTreasure } from '@/api/treasure'
import { loadMap, destroyMap, getCurrentPosition } from '@/utils/map'

const router = useRouter()
const userStore = useUserStore()
const locationStore = useLocationStore()

const formRef = ref<FormInstance>()
const mapRef = ref()
const imageList = ref<UploadUserFile[]>([])
const publishStatus = ref(1)
const submitting = ref(false)
const locating = ref(false)

const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/api/upload/image'
const uploadHeaders = {
  Authorization: 'Bearer ' + (localStorage.getItem('token') || '')
}

const formData = reactive({
  title: '',
  description: '',
  latitude: null as number | null,
  longitude: null as number | null,
  address: '',
  radius: 30,
  difficulty: 3,
  terrain: 3,
  treasureType: 1,
  sizeType: 3,
  hints: '',
  needsQrCode: false,
  pointsReward: 100,
  clues: [
    {
      level: 1,
      content: '',
      verifyType: 1,
      unlockType: 1,
      latitude: null as number | null,
      longitude: null as number | null,
      answer: ''
    }
  ]
})

const rules: FormRules = {
  title: [
    { required: true, message: '请输入藏宝标题', trigger: 'blur' },
    { min: 10, max: 100, message: '标题长度在10-100字之间', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入藏宝描述', trigger: 'blur' },
    { min: 50, max: 500, message: '描述长度在50-500字之间', trigger: 'blur' }
  ],
  latitude: [
    { required: true, message: '请选择藏宝位置', trigger: 'change' }
  ]
}

const initMiniMap = async () => {
  try {
    const map = await loadMap('location-map', {
      center: [locationStore.longitude, locationStore.latitude],
      zoom: 13,
      zoomEnable: true,
      dragEnable: false
    })
  } catch (error) {
    console.error('初始化地图失败:', error)
  }
}

const openLocationPicker = () => {
  ElMessageBox.alert('位置选择器请在完整地图页面实现，当前可使用"使用当前位置"功能', '提示', {
    confirmButtonText: '知道了'
  })
}

const useCurrentLocation = async () => {
  locating.value = true
  try {
    const position = await getCurrentPosition()
    formData.latitude = position.latitude
    formData.longitude = position.longitude
    formData.address = position.address || ''
    locationStore.setLocation(position.longitude, position.latitude, position.address)
    ElMessage.success('已获取当前位置')
  } catch (error: any) {
    ElMessage.error(error.message || '定位失败')
  } finally {
    locating.value = false
  }
}

const setClueToCurrentLocation = (index: number) => {
  if (formData.latitude && formData.longitude) {
    formData.clues[index].latitude = formData.latitude
    formData.clues[index].longitude = formData.longitude
    ElMessage.success('已设置为当前藏宝位置')
  } else {
    ElMessage.warning('请先选择藏宝位置')
  }
}

const addClue = () => {
  if (formData.clues.length >= 10) {
    ElMessage.warning('最多添加10层线索')
    return
  }
  formData.clues.push({
    level: formData.clues.length + 1,
    content: '',
    verifyType: 1,
    unlockType: 2,
    latitude: null,
    longitude: null,
    answer: ''
  })
}

const removeClue = (index: number) => {
  if (formData.clues.length <= 1) {
    ElMessage.warning('至少保留1层线索')
    return
  }
  formData.clues.splice(index, 1)
  formData.clues.forEach((clue, i) => {
    clue.level = i + 1
  })
}

const handleImageSuccess = (response: any) => {
  console.log('上传成功:', response)
}

const handleImageError = (error: any) => {
  ElMessage.error('图片上传失败')
  console.error(error)
}

const handleImageRemove = (file: UploadUserFile) => {
  console.log('删除图片:', file)
}

const goBack = () => {
  router.back()
}

const resetForm = () => {
  formRef.value?.resetFields()
  imageList.value = []
  publishStatus.value = 1
}

const submitForm = async () => {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return

    const hasValidClue = formData.clues.some(clue => clue.content.trim())
    if (!hasValidClue) {
      ElMessage.warning('请至少填写一条线索内容')
      return
    }

    const hasGpsClue = formData.clues.some(clue => 
      clue.verifyType === 1 && (!clue.latitude || !clue.longitude)
    )
    if (hasGpsClue) {
      ElMessage.warning('GPS验证的线索需要设置坐标位置')
      return
    }

    if (formData.needsQrCode) {
      const hasQrClue = formData.clues.some(clue => clue.verifyType === 2)
      if (!hasQrClue) {
        ElMessage.warning('开启二维码验证需要添加至少一条二维码验证的线索')
        return
      }
    }

    submitting.value = true
    try {
      const submitData = {
        ...formData,
        status: publishStatus.value,
        images: imageList.value.map(img => ({
          imageUrl: img.url || img.response?.data?.url,
          thumbnailUrl: img.url || img.response?.data?.url
        }))
      }

      const response = await createTreasure(submitData)
      
      if (publishStatus.value === 0) {
        ElMessage.success('草稿保存成功')
      } else {
        ElMessage.success('提交审核成功，请等待管理员审核')
      }
      
      router.push('/user/treasures')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      submitting.value = false
    }
  })
}

onMounted(() => {
  if (locationStore.hasLocation) {
    formData.latitude = locationStore.latitude
    formData.longitude = locationStore.longitude
    formData.address = locationStore.address || ''
  }
})
</script>

<style lang="scss" scoped>
.treasure-create-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 30px;
}

.page-header {
  background: #fff;
  border-bottom: 1px solid #eee;

  .page-title {
    font-size: 16px;
    font-weight: 600;
  }
}

.treasure-form {
  padding: 16px;

  .form-card {
    margin-bottom: 16px;

    .card-title {
      font-weight: 600;
      color: #303133;
    }
  }

  .form-tip {
    margin-left: 10px;
    font-size: 12px;
    color: #909399;
  }

  .form-desc {
    margin-top: 8px;
  }
}

.location-picker {
  .mini-map {
    width: 100%;
    height: 200px;
    border-radius: 8px;
    overflow: hidden;
    background: #e4e7ed;
  }

  .location-actions {
    display: flex;
    gap: 12px;
    margin-top: 12px;
  }
}

.selected-location {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 8px 12px;
  background: #ecf5ff;
  border-radius: 4px;
  font-size: 14px;
  color: #409eff;
}

.rate-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  padding: 0 8px;

  .rate-label {
    font-size: 12px;
    color: #909399;
  }
}

.clue-list {
  .clue-item {
    padding: 16px;
    background: #f5f7fa;
    border-radius: 8px;
    margin-bottom: 16px;

    .clue-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .clue-number {
        font-weight: 600;
        color: #409eff;
      }
    }

    .gps-verify {
      display: flex;
      align-items: center;
    }
  }
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}
</style>
