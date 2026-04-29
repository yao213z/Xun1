<template>
  <div class="login-page">
    <div class="login-page__header">
      <div class="login-page__logo">
        <span class="login-page__icon">📍</span>
      </div>
      <h1 class="login-page__title">藏宝寻宝</h1>
      <p class="login-page__subtitle">发现身边的宝藏</p>
    </div>

    <div class="login-page__form">
      <div class="form-item">
        <div class="form-item__icon">👤</div>
        <input
          v-model="form.username"
          type="text"
          placeholder="请输入用户名"
          class="form-item__input"
        />
      </div>

      <div class="form-item">
        <div class="form-item__icon">🔒</div>
        <input
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="请输入密码"
          class="form-item__input"
        />
        <div class="form-item__toggle" @click="showPassword = !showPassword">
          {{ showPassword ? '🙈' : '👁️' }}
        </div>
      </div>

      <div class="login-page__actions">
        <button
          class="login-page__btn login-page__btn--primary"
          :disabled="loading"
          @click="handleLogin"
        >
          <span v-if="loading">登录中...</span>
          <span v-else>登录</span>
        </button>

        <div class="login-page__links">
          <router-link to="/register" class="login-page__link">
            新用户注册
          </router-link>
          <span class="login-page__divider">|</span>
          <span class="login-page__link" @click="handleForgetPassword">
            忘记密码？
          </span>
        </div>
      </div>
    </div>

    <div class="login-page__footer">
      <p class="login-page__agreement">
        登录即表示同意
        <span class="login-page__link-blue">用户协议</span>
        和
        <span class="login-page__link-blue">隐私政策</span>
      </p>
    </div>

    <van-popup
      v-model:show="showResetPopup"
      position="bottom"
      round
      :style="{ height: '70%' }"
    >
      <div class="reset-password">
        <div class="reset-password__header">
          <h3>重置密码</h3>
          <span class="reset-password__close" @click="showResetPopup = false">✕</span>
        </div>

        <div class="reset-password__form">
          <div class="form-item">
            <input
              v-model="resetForm.email"
              type="email"
              placeholder="请输入注册邮箱"
              class="form-item__input"
            />
            <button
              class="form-item__code-btn"
              :disabled="sendingCode || countdown > 0"
              @click="handleSendCode"
            >
              {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
            </button>
          </div>

          <div class="form-item">
            <input
              v-model="resetForm.verifyCode"
              type="text"
              placeholder="请输入验证码"
              class="form-item__input"
            />
          </div>

          <div class="form-item">
            <input
              v-model="resetForm.newPassword"
              :type="showResetPassword ? 'text' : 'password'"
              placeholder="请输入新密码"
              class="form-item__input"
            />
            <div class="form-item__toggle" @click="showResetPassword = !showResetPassword">
              {{ showResetPassword ? '🙈' : '👁️' }}
            </div>
          </div>

          <div class="form-item">
            <input
              v-model="resetForm.confirmPassword"
              type="password"
              placeholder="请确认新密码"
              class="form-item__input"
            />
          </div>

          <button
            class="reset-password__btn"
            :disabled="resetLoading"
            @click="handleResetPassword"
          >
            {{ resetLoading ? '提交中...' : '确认重置' }}
          </button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, sendVerifyCode, resetPassword, LoginDTO } from '@/api/auth'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const showPassword = ref(false)

const form = reactive<LoginDTO>({
  username: '',
  password: ''
})

const showResetPopup = ref(false)
const resetLoading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const showResetPassword = ref(false)
let countdownTimer: number | null = null

const resetForm = reactive({
  email: '',
  verifyCode: '',
  newPassword: '',
  confirmPassword: ''
})

const handleLogin = async () => {
  if (!form.username.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (!form.password.trim()) {
    ElMessage.warning('请输入密码')
    return
  }

  loading.value = true
  try {
    await userStore.handleLogin(form)
    ElMessage.success('登录成功')
    router.push('/home')
  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleForgetPassword = () => {
  showResetPopup.value = true
}

const handleSendCode = async () => {
  if (!resetForm.email.trim()) {
    ElMessage.warning('请输入邮箱')
    return
  }

  sendingCode.value = true
  try {
    await sendVerifyCode(resetForm.email)
    ElMessage.success('验证码已发送')
    startCountdown()
  } catch (error) {
    console.error('发送验证码失败:', error)
  } finally {
    sendingCode.value = false
  }
}

const startCountdown = () => {
  countdown.value = 60
  countdownTimer = window.setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
    }
  }, 1000)
}

const handleResetPassword = async () => {
  if (!resetForm.email.trim()) {
    ElMessage.warning('请输入邮箱')
    return
  }
  if (!resetForm.verifyCode.trim()) {
    ElMessage.warning('请输入验证码')
    return
  }
  if (!resetForm.newPassword.trim()) {
    ElMessage.warning('请输入新密码')
    return
  }
  if (resetForm.newPassword.length < 6) {
    ElMessage.warning('密码长度不能少于6位')
    return
  }
  if (resetForm.newPassword !== resetForm.confirmPassword) {
    ElMessage.warning('两次密码输入不一致')
    return
  }

  resetLoading.value = true
  try {
    await resetPassword({
      email: resetForm.email,
      verifyCode: resetForm.verifyCode,
      newPassword: resetForm.newPassword,
      confirmPassword: resetForm.confirmPassword
    })
    ElMessage.success('密码重置成功，请重新登录')
    showResetPopup.value = false
  } catch (error) {
    console.error('重置密码失败:', error)
  } finally {
    resetLoading.value = false
  }
}

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40px 24px 20px;

  &__header {
    text-align: center;
    margin-bottom: 40px;
  }

  &__logo {
    width: 80px;
    height: 80px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;

    .login-page__icon {
      font-size: 40px;
    }
  }

  &__title {
    font-size: 28px;
    font-weight: 600;
    color: #fff;
    margin: 0 0 8px 0;
  }

  &__subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
    margin: 0;
  }

  &__form {
    background: #fff;
    border-radius: 16px;
    padding: 32px 24px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  }

  &__actions {
    margin-top: 24px;
  }

  &__btn {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 24px;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;

    &--primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      &:active:not(:disabled) {
        transform: scale(0.98);
      }
    }
  }

  &__links {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 20px;
  }

  &__link {
    font-size: 14px;
    color: #666;
    cursor: pointer;
    transition: color 0.2s;

    &:hover {
      color: #409eff;
    }
  }

  &__link-blue {
    color: #409eff;
    cursor: pointer;
  }

  &__divider {
    color: #ddd;
    margin: 0 12px;
  }

  &__footer {
    margin-top: auto;
    text-align: center;
    padding-top: 20px;
  }

  &__agreement {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.7);
    margin: 0;
  }
}

.form-item {
  display: flex;
  align-items: center;
  height: 52px;
  border-bottom: 1px solid #eee;
  position: relative;

  &__icon {
    font-size: 18px;
    margin-right: 12px;
  }

  &__input {
    flex: 1;
    height: 100%;
    border: none;
    outline: none;
    font-size: 15px;
    color: #333;

    &::placeholder {
      color: #999;
    }
  }

  &__toggle {
    font-size: 18px;
    cursor: pointer;
    padding: 8px;
    user-select: none;
  }

  &__code-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    padding: 8px 16px;
    border-radius: 16px;
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.reset-password {
  padding: 0 24px;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 0;
    border-bottom: 1px solid #eee;

    h3 {
      margin: 0;
      font-size: 18px;
      color: #333;
    }
  }

  &__close {
    font-size: 20px;
    color: #999;
    cursor: pointer;
  }

  &__form {
    padding-top: 24px;
  }

  &__btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 24px;
    font-size: 16px;
    font-weight: 500;
    margin-top: 24px;
    cursor: pointer;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}
</style>
