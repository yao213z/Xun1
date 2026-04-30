import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/login/register.vue'),
    meta: { title: '注册', requiresAuth: false }
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/home/index.vue'),
    meta: { title: '首页', requiresAuth: false }
  },
  {
    path: '/map',
    name: 'Map',
    component: () => import('@/views/map/index.vue'),
    meta: { title: '地图', requiresAuth: false }
  },
  {
    path: '/treasure/:id',
    name: 'TreasureDetail',
    component: () => import('@/views/treasure/detail.vue'),
    meta: { title: '藏宝详情', requiresAuth: false }
  },
  {
    path: '/treasure/create',
    name: 'TreasureCreate',
    component: () => import('@/views/treasure/create.vue'),
    meta: { title: '发布藏宝', requiresAuth: true }
  },
  {
    path: '/treasure/hunt/:id',
    name: 'TreasureHunt',
    component: () => import('@/views/treasure/hunt.vue'),
    meta: { title: '寻宝进行中', requiresAuth: true }
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/user/index.vue'),
    meta: { title: '我的', requiresAuth: true },
    redirect: '/user/profile',
    children: [
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('@/views/user/profile.vue'),
        meta: { title: '个人信息' }
      },
      {
        path: 'treasures',
        name: 'UserTreasures',
        component: () => import('@/views/user/treasures.vue'),
        meta: { title: '我的藏宝' }
      },
      {
        path: 'hunts',
        name: 'UserHunts',
        component: () => import('@/views/user/hunts.vue'),
        meta: { title: '寻宝足迹' }
      },
      {
        path: 'badges',
        name: 'UserBadges',
        component: () => import('@/views/user/badges.vue'),
        meta: { title: '成就徽章' }
      },
      {
        path: 'timeline',
        name: 'UserTimeline',
        component: () => import('@/views/user/timeline.vue'),
        meta: { title: '动态时间轴' }
      },
      {
        path: 'favorites',
        name: 'UserFavorites',
        component: () => import('@/views/user/favorites.vue'),
        meta: { title: '我的收藏' }
      }
    ]
  },
  {
    path: '/user/:id',
    name: 'UserHome',
    component: () => import('@/views/user/home.vue'),
    meta: { title: '用户主页', requiresAuth: false }
  },
  {
    path: '/log',
    name: 'LogList',
    component: () => import('@/views/log/index.vue'),
    meta: { title: '社交广场', requiresAuth: false }
  },
  {
    path: '/log/create',
    name: 'LogCreate',
    component: () => import('@/views/log/create.vue'),
    meta: { title: '发布动态', requiresAuth: true }
  },
  {
    path: '/log/:id',
    name: 'LogDetail',
    component: () => import('@/views/log/detail.vue'),
    meta: { title: '动态详情', requiresAuth: false }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/index.vue'),
    meta: { title: '后台管理', requiresAuth: true, requiresAdmin: true },
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/dashboard.vue'),
        meta: { title: '数据看板' }
      },
      {
        path: 'user',
        name: 'AdminUser',
        component: () => import('@/views/admin/user.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'treasure-audit',
        name: 'AdminTreasureAudit',
        component: () => import('@/views/admin/treasure-audit.vue'),
        meta: { title: '藏宝审核' }
      },
      {
        path: 'log-audit',
        name: 'AdminLogAudit',
        component: () => import('@/views/admin/log-audit.vue'),
        meta: { title: '日志审核' }
      },
      {
        path: 'report',
        name: 'AdminReport',
        component: () => import('@/views/admin/report.vue'),
        meta: { title: '举报管理' }
      },
      {
        path: 'badge',
        name: 'AdminBadge',
        component: () => import('@/views/admin/badge.vue'),
        meta: { title: '徽章管理' }
      },
      {
        path: 'config',
        name: 'AdminConfig',
        component: () => import('@/views/admin/config.vue'),
        meta: { title: '系统配置' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  document.title = `${to.meta.title || '藏宝寻宝'} - 互动平台`

  const userStore = useUserStore()
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth && !token) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  if (to.meta.requiresAdmin) {
    if (!userStore.isLoggedIn) {
      await userStore.fetchUserInfo()
    }
    if (!userStore.isAdmin) {
      next({ name: 'Home' })
      return
    }
  }

  if (token && !userStore.isLoggedIn) {
    try {
      await userStore.fetchUserInfo()
    } catch (error) {
      localStorage.removeItem('token')
    }
  }

  next()
})

router.afterEach(() => {
  NProgress.done()
})

export default router
