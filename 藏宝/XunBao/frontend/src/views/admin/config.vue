<template>
  <div class="audit-container">
    <div class="page-header">
      <h2>系统配置</h2>
      <div class="header-actions">
        <el-button type="primary" @click="saveConfig" :loading="saving">
          <el-icon><Check /></el-icon>
          保存配置
        </el-button>
      </div>
    </div>

    <div class="config-section">
      <el-card>
        <template #header>
          <span class="section-title">基本配置</span>
        </template>
        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-width="150px"
        >
          <el-form-item label="网站名称" prop="siteName">
            <el-input v-model="formData.siteName" placeholder="请输入网站名称" />
          </el-form-item>
          <el-form-item label="网站描述" prop="siteDescription">
            <el-input
              v-model="formData.siteDescription"
              type="textarea"
              :rows="2"
              placeholder="请输入网站描述"
            />
          </el-form-item>
          <el-form-item label="网站Logo">
            <el-upload
              class="logo-uploader"
              :action="uploadUrl"
              :headers="uploadHeaders"
              list-type="picture"
              :limit="1"
              accept="image/*"
              :on-success="handleLogoSuccess"
            >
              <el-button type="primary" size="small">
                <el-icon><Upload /></el-icon>
                上传Logo
              </el-button>
              <template #tip>
                <div class="el-upload__tip">支持 jpg、png 格式，建议尺寸 200x60</div>
              </template>
            </el-upload>
          </el-form-item>
          <el-form-item label="联系邮箱" prop="contactEmail">
            <el-input v-model="formData.contactEmail" placeholder="请输入联系邮箱" />
          </el-form-item>
          <el-form-item label="备案号" prop="icpNumber">
            <el-input v-model="formData.icpNumber" placeholder="请输入ICP备案号" />
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <div class="config-section">
      <el-card>
        <template #header>
          <span class="section-title">积分配置</span>
        </template>
        <el-form
          :model="formData.points"
          label-width="200px"
        >
          <el-form-item label="每日签到基础积分">
            <el-input-number v-model="formData.points.dailySignIn" :min="0" :max="1000" />
          </el-form-item>
          <el-form-item label="连续签到额外积分">
            <el-input-number v-model="formData.points.continuousSignIn" :min="0" :max="1000" />
          </el-form-item>
          <el-form-item label="首次寻宝奖励积分">
            <el-input-number v-model="formData.points.firstHunt" :min="0" :max="10000" />
          </el-form-item>
          <el-form-item label="藏宝被找到奖励">
            <el-input-number v-model="formData.points.treasureFound" :min="0" :max="10000" />
          </el-form-item>
          <el-form-item label="发布藏宝奖励">
            <el-input-number v-model="formData.points.treasureCreated" :min="0" :max="10000" />
          </el-form-item>
          <el-form-item label="评论奖励">
            <el-input-number v-model="formData.points.comment" :min="0" :max="1000" />
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <div class="config-section">
      <el-card>
        <template #header>
          <span class="section-title">功能开关</span>
        </template>
        <el-form
          :model="formData.features"
          label-width="150px"
        >
          <el-form-item label="开启注册功能">
            <el-switch v-model="formData.features.enableRegister" />
          </el-form-item>
          <el-form-item label="开启藏宝审核">
            <el-switch v-model="formData.features.enableAudit" />
          </el-form-item>
          <el-form-item label="开启用户举报">
            <el-switch v-model="formData.features.enableReport" />
          </el-form-item>
          <el-form-item label="开启签到功能">
            <el-switch v-model="formData.features.enableSignIn" />
          </el-form-item>
          <el-form-item label="开启徽章系统">
            <el-switch v-model="formData.features.enableBadge" />
          </el-form-item>
          <el-form-item label="开启社交功能">
            <el-switch v-model="formData.features.enableSocial" />
          </el-form-item>
          <el-form-item label="开启文件上传">
            <el-switch v-model="formData.features.enableUpload" />
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <div class="config-section">
      <el-card>
        <template #header>
          <span class="section-title">地图配置</span>
        </template>
        <el-form
          :model="formData.map"
          label-width="150px"
        >
          <el-form-item label="地图服务">
            <el-select v-model="formData.map.provider" placeholder="请选择地图服务">
              <el-option label="高德地图" :value="1" />
              <el-option label="百度地图" :value="2" />
              <el-option label="腾讯地图" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="API密钥">
            <el-input
              v-model="formData.map.apiKey"
              placeholder="请输入地图API密钥"
              show-password
            />
          </el-form-item>
          <el-form-item label="安全密钥">
            <el-input
              v-model="formData.map.securityJsCode"
              placeholder="请输入安全密钥（可选）"
              show-password
            />
          </el-form-item>
          <el-form-item label="默认纬度">
            <el-input-number
              v-model="formData.map.defaultLat"
              :min="-90"
              :max="90"
              :precision="6"
            />
          </el-form-item>
          <el-form-item label="默认经度">
            <el-input-number
              v-model="formData.map.defaultLng"
              :min="-180"
              :max="180"
              :precision="6"
            />
          </el-form-item>
          <el-form-item label="默认缩放级别">
            <el-slider
              v-model="formData.map.defaultZoom"
              :min="1"
              :max="20"
              show-input
            />
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'

const saving = ref(false)
const formRef = ref<FormInstance>()

const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/api/upload/image'
const uploadHeaders = {
  Authorization: 'Bearer ' + (localStorage.getItem('token') || '')
}

const formData = reactive({
  siteName: '藏宝寻宝互动平台',
  siteDescription: '一个基于位置的藏宝寻宝互动平台，用户可以发布藏宝信息，其他用户可以通过地图寻找并解开线索，获得奖励积分和徽章。',
  contactEmail: 'contact@xunbao.com',
  icpNumber: '京ICP备2024000000号-1',
  points: {
    dailySignIn: 10,
    continuousSignIn: 5,
    firstHunt: 100,
    treasureFound: 50,
    treasureCreated: 30,
    comment: 5
  },
  features: {
    enableRegister: true,
    enableAudit: true,
    enableReport: true,
    enableSignIn: true,
    enableBadge: true,
    enableSocial: true,
    enableUpload: true
  },
  map: {
    provider: 1,
    apiKey: '',
    securityJsCode: '',
    defaultLat: 39.9042,
    defaultLng: 116.4074,
    defaultZoom: 13
  }
})

const rules: FormRules = {
  siteName: [
    { required: true, message: '请输入网站名称', trigger: 'blur' }
  ],
  contactEmail: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const handleLogoSuccess = (response: any) => {
  ElMessage.success('Logo上传成功')
}

const saveConfig = async () => {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return

    saving.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success('配置保存成功')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  })
}

onMounted(() => {})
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

.config-section {
  margin-bottom: 20px;

  .section-title {
    font-weight: 600;
    color: #303133;
  }
}
</style>
