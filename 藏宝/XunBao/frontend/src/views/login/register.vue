<template>
  <div class="register-page">
    <div class="register-page__header">
      <div class="register-page__back" @click="$router.back()">
        <span>←</span>
      </div>
      <h1 class="register-page__title">注册账号</h1>
      <div class="register-page__placeholder"></div>
    </div>

    <div class="register-page__content">
      <div class="register-page__logo">
        <span class="register-page__icon">📍</span>
        <p class="register-page__subtitle">加入藏宝寻宝，发现身边的惊喜</p>
      </div>

      <div class="register-page__form">
        <div class="form-item">
          <span class="form-item__label">用户名</span>
          <input
            v-model="form.username"
            type="text"
            placeholder="3-20位字母、数字、下划线或中文"
            class="form-item__input"
          />
        </div>

        <div class="form-item">
          <span class="form-item__label">邮箱</span>
          <input
            v-model="form.email"
            type="email"
            placeholder="请输入邮箱地址"
            class="form-item__input"
          />
        </div>

        <div class="form-item">
          <span class="form-item__label">验证码</span>
          <input
            v-model="form.verifyCode"
            type="text"
            placeholder="请输入验证码"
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
          <span class="form-item__label">密码</span>
          <input
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="6-20位字符"
            class="form-item__input"
          />
          <div class="form-item__toggle" @click="showPassword = !showPassword">
            {{ showPassword ? '🙈' : '👁️' }}
          </div>
        </div>

        <div class="form-item">
          <span class="form-item__label">确认密码</span>
          <input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            class="form-item__input"
          />
        </div>

        <div class="register-page__agreement">
          <van-checkbox v-model="agreed" shape="square">
            我已阅读并同意
            <span class="text-primary">《用户协议》</span>
            和
            <span class="text-primary">《隐私政策》</span>
          </van-checkbox>
        </div>

        <button
          class="register-page__btn"
          :disabled="loading || !agreed"
          @click="handleRegister"
        >
          {{ loading ? '注册中...' : '立即注册' }}
        </button>
      </div>

      <div class="register-page__login">
        已有账号？
        <router-link to="/login" class="register-page__link">
          立即登录
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { register, sendVerifyCode, RegisterDTO } from '@/api/auth'

const router = useRouter()

const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const showPassword = ref(false)
const agreed = ref(false)
let countdownTimer: number | null = null

const form = reactive<RegisterDTO>({
  username: '',
  email: '',
  verifyCode: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const handleSendCode = async () => {
  if (!form.email.trim()) {
    ElMessage.warning('请输入邮箱')
    return
  }

  sendingCode.value = true
  try {
    await sendVerifyCode(form.email)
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

const handleRegister = async () => {
  if (!form.username.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (form.username.length < 3 || form.username.length > 20) {
    ElMessage.warning('用户名长度必须在3-20位之间')
    return
  }
  if (!form.email.trim()) {
    ElMessage.warning('请输入邮箱')
    return
  }
  if (!form.verifyCode.trim()) {
    ElMessage.warning('请输入验证码')
    return
  }
  if (!form.password.trim()) {
    ElMessage.warning('请输入密码')
    return
  }
  if (form.password.length < 6 || form.password.length > 20) {
    ElMessage.warning('密码长度必须在6-20位之间')
    return
  }
  if (form.password !== form.confirmPassword) {
    ElMessage.warning('两次密码输入不一致')
    return
  }
  if (!agreed.value) {
    ElMessage.warning('请先阅读并同意用户协议')
    return
  }

  loading.value = true
  try {
    await register(form)
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } catch (error) {
    console.error('注册失败:', error)
  } finally {
    loading.value = false
  }
}

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped lang="scss">
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 46px;
    padding: 0 16px;
    position: sticky;
    top: 0;
  }

  &__back {
    font-size: 24px;
    color: #fff;
    cursor: pointer;
    width: 40px;
  }

  &__title {
    font-size: 17px;
    font-weight: 500;
    color: #fff;
    margin: 0;
  }

  &__placeholder {
    width: 40px;
  }

  &__content {
    flex: 1;
    background: #fff;
    border-radius: 24px 24px 0 0;
    padding: 32px 24px;
    overflow-y: auto;
  }

  &__logo {
    text-align: center;
    margin-bottom: 32px;

    .register-page__icon {
      font-size: 48px;
    }

    .register-page__subtitle {
      font-size: 13px;
      color: #999;
      margin: 8px 0 0 0;
    }
  }

  &__form {
    margin-bottom: 24px;
  }

  &__agreement {
    margin: 20px 0;
    font-size: 13px;
    color: #666;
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
    cursor: pointer;
    transition: all 0.2s;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }
  }

  &__login {
    text-align: center;
    font-size: 14px;
    color: #666;
  }

  &__link {
    color: #409eff;
    text-decoration: none;
  }
}

.form-item {
  display: flex;
  align-items: center;
  height: 52px;
  border-bottom: 1px solid #f0f0f0;
  position: relative;

  &__label {
    width: 72px;
    font-size: 15px;
    color: #333;
    flex-shrink: 0;
  }

  &__input {
    flex: 1;
    height: 100%;
    border: none;
    outline: none;
    font-size: 15px;
    color: #333;

    &::placeholder {
      color: #bbb;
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

.text-primary {
  color: #409eff;
}
</style>
