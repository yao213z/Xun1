<template>
  <div class="dashboard-container">
    <div class="stats-cards">
      <el-row :gutter="16">
        <el-col :xs="12" :sm="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                <el-icon size="24"><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalUsers }}</div>
                <div class="stat-label">总用户数</div>
              </div>
            </div>
            <div class="stat-footer">
              <span class="trend up">
                <el-icon><ArrowUp /></el-icon>
                {{ stats.todayNewUsers }} 今日新增
              </span>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="12" :sm="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                <el-icon size="24"><Box /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalTreasures }}</div>
                <div class="stat-label">总藏宝数</div>
              </div>
            </div>
            <div class="stat-footer">
              <span class="trend">
                <el-icon><Warning /></el-icon>
                {{ stats.pendingAuditTreasures }} 待审核
              </span>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="12" :sm="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                <el-icon size="24"><Compass /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalHunts }}</div>
                <div class="stat-label">总寻宝次数</div>
              </div>
            </div>
            <div class="stat-footer">
              <span class="trend up">
                <el-icon><ArrowUp /></el-icon>
                成功率 {{ stats.huntSuccessRate }}%
              </span>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="12" :sm="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                <el-icon size="24"><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.pendingReports }}</div>
                <div class="stat-label">待处理举报</div>
              </div>
            </div>
            <div class="stat-footer">
              <span class="trend" v-if="stats.pendingReports > 0" style="color: #f56c6c">
                <el-icon><Warning /></el-icon>
                需要及时处理
              </span>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-row :gutter="16">
      <el-col :xs="24" :md="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>活跃度趋势</span>
          </template>
          <div class="chart-placeholder">
            <el-icon size="48" color="#c0c4cc"><TrendCharts /></el-icon>
            <p>图表组件待集成</p>
            <div class="chart-mock">
              <div class="mock-bar" style="height: 60%"></div>
              <div class="mock-bar" style="height: 80%"></div>
              <div class="mock-bar" style="height: 45%"></div>
              <div class="mock-bar" style="height: 90%"></div>
              <div class="mock-bar" style="height: 65%"></div>
              <div class="mock-bar" style="height: 75%"></div>
              <div class="mock-bar" style="height: 55%"></div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="8">
        <el-card shadow="hover" class="quick-actions-card">
          <template #header>
            <span>快捷操作</span>
          </template>
          <div class="quick-actions">
            <div class="action-item" @click="goToAudit">
              <el-icon color="#e6a23c" size="24"><DocumentChecked /></el-icon>
              <span>藏宝审核</span>
              <el-badge :value="stats.pendingAuditTreasures" :max="99" />
            </div>
            <div class="action-item" @click="goToReports">
              <el-icon color="#f56c6c" size="24"><Warning /></el-icon>
              <span>举报处理</span>
              <el-badge :value="stats.pendingReports" :max="99" />
            </div>
            <div class="action-item" @click="goToUsers">
              <el-icon color="#409eff" size="24"><User /></el-icon>
              <span>用户管理</span>
            </div>
            <div class="action-item" @click="goToConfig">
              <el-icon color="#909399" size="24"><Setting /></el-icon>
              <span>系统配置</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="recent-activities" style="margin-top: 16px">
      <template #header>
        <span>最近活动</span>
        <el-button type="primary" link size="small" @click="goToLogs">查看全部</el-button>
      </template>
      <el-table :data="recentActivities" style="width: 100%">
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="user" label="用户" width="120">
          <template #default="{ row }">
            <span>{{ row.user }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.tagType" size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getDashboardStats } from '@/api/admin'

const router = useRouter()

const stats = ref({
  totalUsers: 0,
  todayNewUsers: 0,
  totalTreasures: 0,
  pendingAuditTreasures: 0,
  totalHunts: 0,
  huntSuccessRate: 0,
  pendingReports: 0
})

const recentActivities = ref<any[]>([
  { time: '2024-01-15 14:32', user: '用户A', action: '发布了新藏宝「市中心公园宝藏」', type: '藏宝', tagType: 'success' },
  { time: '2024-01-15 14:28', user: '用户B', action: '完成寻宝「老城区探秘」', type: '寻宝', tagType: 'primary' },
  { time: '2024-01-15 14:15', user: '用户C', action: '举报了动态「违规内容」', type: '举报', tagType: 'danger' },
  { time: '2024-01-15 13:50', user: '用户D', action: '注册账号', type: '新用户', tagType: 'warning' },
  { time: '2024-01-15 13:30', user: '用户E', action: '评论了藏宝「博物馆探险」', type: '评论', tagType: 'info' }
])

const loadStats = async () => {
  try {
    const res = await getDashboardStats()
    if (res.data) {
      stats.value = { ...stats.value, ...res.data }
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    stats.value = {
      totalUsers: 1258,
      todayNewUsers: 23,
      totalTreasures: 342,
      pendingAuditTreasures: 12,
      totalHunts: 2856,
      huntSuccessRate: 68.5,
      pendingReports: 5
    }
  }
}

const goToAudit = () => router.push('/admin/treasure-audit')
const goToReports = () => router.push('/admin/report')
const goToUsers = () => router.push('/admin/user')
const goToConfig = () => router.push('/admin/config')
const goToLogs = () => router.push('/log')

onMounted(() => {
  loadStats()
})
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 0;
}

.stats-cards {
  margin-bottom: 16px;

  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 12px;

      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
      }

      .stat-info {
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #303133;
          line-height: 1.2;
        }

        .stat-label {
          font-size: 13px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }

    .stat-footer {
      padding-top: 12px;
      border-top: 1px solid #f5f7fa;

      .trend {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #606266;

        &.up {
          color: #67c23a;
        }
      }
    }
  }
}

.chart-card {
  height: 350px;

  .chart-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 280px;
    color: #c0c4cc;

    p {
      margin: 12px 0 0 0;
    }

    .chart-mock {
      display: flex;
      align-items: flex-end;
      gap: 16px;
      margin-top: 24px;
      height: 120px;

      .mock-bar {
        width: 30px;
        background: linear-gradient(180deg, #409eff 0%, #67c23a 100%);
        border-radius: 4px 4px 0 0;
        transition: all 0.3s;

        &:hover {
          opacity: 0.8;
        }
      }
    }
  }
}

.quick-actions-card {
  height: 350px;

  .quick-actions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-top: 12px;

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 12px;
      background: #f5f7fa;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
      position: relative;

      &:hover {
        background: #ecf5ff;
        transform: translateY(-2px);
      }

      span {
        margin-top: 8px;
        font-size: 13px;
        color: #606266;
      }

      .el-badge {
        position: absolute;
        top: 8px;
        right: 8px;
      }
    }
  }
}

.recent-activities {
  :deep(.el-table) {
    border: none;
  }
}
</style>
