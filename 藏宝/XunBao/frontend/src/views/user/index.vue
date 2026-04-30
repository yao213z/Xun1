<template>
  <div class="user-container">
    <div class="user-header">
      <div class="user-info" @click="goToProfile">
        <el-avatar :size="64" :src="userStore.userInfo?.avatar">
          <el-icon size="32"><User /></el-icon>
        </el-avatar>
        <div class="user-detail">
          <h2 class="user-name">
            {{ userStore.userInfo?.nickname || userStore.userInfo?.username }}
            <el-tag v-if="userStore.isAdmin" type="danger" size="small">管理员</el-tag>
            <el-tag v-else-if="userStore.isVerified" type="success" size="small">已认证</el-tag>
          </h2>
          <div class="user-level">
            <el-rate
              v-model="userStore.userInfo?.level"
              disabled
              :max="10"
              :texts="['', 'Lv.1', 'Lv.2', 'Lv.3', 'Lv.4', 'Lv.5', 'Lv.6', 'Lv.7', 'Lv.8', 'Lv.9', 'Lv.10']"
              show-text
            />
            <span class="points">积分: {{ userStore.userInfo?.points }}</span>
          </div>
        </div>
        <el-icon class="arrow"><ArrowRight /></el-icon>
      </div>

      <div class="user-stats">
        <div class="stat-item">
          <span class="stat-value">{{ userStore.userInfo?.createdTreasureCount || 0 }}</span>
          <span class="stat-label">发布藏宝</span>
        </div>
        <div class="stat-item" @click="goToHunts">
          <span class="stat-value">{{ userStore.userInfo?.foundTreasureCount || 0 }}</span>
          <span class="stat-label">发现藏宝</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ userStore.userInfo?.favoriteCount || 0 }}</span>
          <span class="stat-label">我的收藏</span>
        </div>
        <div class="stat-item" @click="goToBadges">
          <span class="stat-value">{{ userStore.userInfo?.badgeCount || 0 }}</span>
          <span class="stat-label">获得徽章</span>
        </div>
      </div>
    </div>

    <div class="user-menu-list">
      <el-card shadow="never" class="menu-card">
        <el-menu
          :default-active="activeMenu"
          router
          mode="horizontal"
          background-color="#fff"
          text-color="#606266"
          active-text-color="#409eff"
          class="menu-horizontal"
        >
          <el-menu-item index="/user/profile">
            <el-icon><User /></el-icon>
            <span>个人信息</span>
          </el-menu-item>
          <el-menu-item index="/user/treasures">
            <el-icon><Box /></el-icon>
            <span>我的藏宝</span>
          </el-menu-item>
          <el-menu-item index="/user/hunts">
            <el-icon><Compass /></el-icon>
            <span>寻宝足迹</span>
          </el-menu-item>
          <el-menu-item index="/user/badges">
            <el-icon><Medal /></el-icon>
            <span>成就徽章</span>
          </el-menu-item>
          <el-menu-item index="/user/timeline">
            <el-icon><Clock /></el-icon>
            <span>动态时间轴</span>
          </el-menu-item>
          <el-menu-item index="/user/favorites">
            <el-icon><Star /></el-icon>
            <span>我的收藏</span>
          </el-menu-item>
        </el-menu>
      </el-card>
    </div>

    <div class="user-content">
      <router-view />
    </div>

    <div class="user-actions">
      <el-card shadow="never">
        <template #header>
          <span>快捷操作</span>
        </template>
        <div class="quick-actions">
          <div class="action-item" @click="goToCreateTreasure">
            <el-icon color="#409eff" size="24"><Plus /></el-icon>
            <span>发布藏宝</span>
          </div>
          <div class="action-item" @click="showSignInDialog">
            <el-icon :color="hasSignedToday ? '#67c23a' : '#e6a23c'" size="24">
              <Calendar />
            </el-icon>
            <span>{{ hasSignedToday ? '已签到' : '签到' }}</span>
          </div>
          <div class="action-item" v-if="userStore.isAdmin" @click="goToAdmin">
            <el-icon color="#f56c6c" size="24"><Setting /></el-icon>
            <span>后台管理</span>
          </div>
        </div>
      </el-card>
    </div>

    <div class="logout-section">
      <el-button type="danger" plain @click="handleLogout">
        <el-icon><SwitchButton /></el-icon>
        退出登录
      </el-button>
    </div>

    <el-dialog
      v-model="signInDialogVisible"
      title="每日签到"
      width="320px"
    >
      <div class="sign-in-content">
        <div class="sign-in-icon" v-if="!signInLoading">
          <el-icon :color="hasSignedToday ? '#67c23a' : '#e6a23c'" size="64">
            <Calendar />
          </el-icon>
        </div>
        <div class="sign-in-icon" v-else>
          <el-icon class="is-loading" size="64"><Loading /></el-icon>
        </div>
        <h3>{{ hasSignedToday ? '今日已签到' : '今日签到' }}</h3>
        <p v-if="hasSignedToday">
          连续签到 <span class="highlight">{{ signInInfo?.continuousDays || 0 }}</span> 天
        </p>
        <p v-else>
          签到可获得积分奖励
          <br />
          连续签到可获得更多奖励
        </p>
      </div>
      <template #footer>
        <el-button @click="signInDialogVisible = false">关闭</el-button>
        <el-button
          v-if="!hasSignedToday"
          type="primary"
          @click="handleSignIn"
          :loading="signInLoading"
        >
          立即签到
        </el-button>
      </template>
    </el-dialog>

    <Tabbar />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import Tabbar from '@/components/TabBar.vue'
import { signIn as apiSignIn, getSignInInfo } from '@/api/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const signInDialogVisible = ref(false)
const signInLoading = ref(false)
const signInInfo = ref<any>(null)

const activeMenu = computed(() => route.path)
const hasSignedToday = computed(() => signInInfo.value?.hasSignedToday)

const loadSignInInfo = async () => {
  try {
    const res = await getSignInInfo()
    signInInfo.value = res.data
  } catch (error) {
    console.error('获取签到信息失败:', error)
  }
}

const showSignInDialog = () => {
  loadSignInInfo()
  signInDialogVisible.value = true
}

const handleSignIn = async () => {
  signInLoading.value = true
  try {
    const res = await apiSignIn()
    signInInfo.value = res.data
    ElMessage.success(`签到成功！获得 ${res.data.pointsEarned} 积分`)
    await userStore.fetchUserInfo()
  } catch (error: any) {
    ElMessage.error(error.message || '签到失败')
  } finally {
    signInLoading.value = false
  }
}

const handleLogout = async () => {
  await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  userStore.logout()
  router.push('/login')
  ElMessage.success('已退出登录')
}

const goToProfile = () => {
  router.push('/user/profile')
}

const goToHunts = () => {
  router.push('/user/hunts')
}

const goToBadges = () => {
  router.push('/user/badges')
}

const goToCreateTreasure = () => {
  router.push('/treasure/create')
}

const goToAdmin = () => {
  router.push('/admin')
}

onMounted(() => {
  loadSignInInfo()
})
</script>

<style lang="scss" scoped>
.user-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 70px;
}

.user-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px 20px 20px;
  color: #fff;

  .user-info {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    cursor: pointer;

    .user-detail {
      flex: 1;

      .user-name {
        font-size: 20px;
        font-weight: 600;
        margin: 0 0 8px 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .user-level {
        display: flex;
        align-items: center;
        gap: 12px;

        .points {
          font-size: 14px;
          opacity: 0.9;
        }
      }
    }

    .arrow {
      font-size: 20px;
      opacity: 0.7;
    }
  }

  .user-stats {
    display: flex;
    justify-content: space-around;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.2);

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;

      .stat-value {
        font-size: 24px;
        font-weight: 600;
        margin-bottom: 4px;
      }

      .stat-label {
        font-size: 13px;
        opacity: 0.8;
      }
    }
  }
}

.user-menu-list {
  padding: 12px;

  .menu-card {
    border-radius: 12px;
    margin-bottom: 12px;

    .menu-horizontal {
      border: none;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-around;
      padding: 8px 0;

      .el-menu-item {
        border-bottom: none !important;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        min-width: 70px;
        padding: 8px 12px !important;
        height: auto;
        line-height: 1.5;

        .el-icon {
          font-size: 24px;
        }

        span {
          font-size: 12px;
        }
      }
    }
  }
}

.user-content {
  padding: 0 12px;
  margin-bottom: 12px;
}

.user-actions {
  padding: 0 12px 12px;

  .quick-actions {
    display: flex;
    justify-content: space-around;
    padding: 12px 0;

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      cursor: pointer;

      span {
        font-size: 13px;
        color: #606266;
      }
    }
  }
}

.logout-section {
  padding: 20px 12px;
  display: flex;
  justify-content: center;
}

.sign-in-content {
  text-align: center;
  padding: 20px 0;

  .sign-in-icon {
    margin-bottom: 16px;
  }

  h3 {
    margin: 0 0 12px 0;
    font-size: 18px;
    color: #303133;
  }

  p {
    margin: 0;
    font-size: 14px;
    color: #606266;
    line-height: 1.8;

    .highlight {
      color: #409eff;
      font-weight: 600;
    }
  }
}
</style>
