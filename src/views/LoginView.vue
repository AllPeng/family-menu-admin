<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { KnifeFork, Lock, User } from '@element-plus/icons-vue'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const form = reactive({
  username: '',
  password: '',
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    await authStore.login(form.username.trim(), form.password)
    ElMessage.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await router.replace(redirect)
  } catch {
    // 错误提示已由请求拦截器统一处理
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <span class="login-brand-mark"><KnifeFork /></span>
        <strong>家宴</strong>
        <small>FAMILY MENU · 管理后台</small>
      </div>

      <div class="login-heading">
        <h1>管理员登录</h1>
        <p>仅平台管理员可登录后台管理，普通用户请使用小程序</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large" @submit.prevent="handleSubmit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="管理员账号" autocomplete="username" clearable>
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            autocomplete="current-password"
            show-password
            @keyup.enter="handleSubmit"
          >
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-button class="login-submit" type="primary" native-type="submit" :loading="submitting">
          登录
        </el-button>
      </el-form>

      <div class="login-footer">用心记录家的味道</div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: grid;
  min-height: 100vh;
  padding: 24px;
  place-items: center;
  background:
    radial-gradient(circle at 18% 20%, rgba(196, 214, 195, 0.55), transparent 42%),
    radial-gradient(circle at 82% 78%, rgba(240, 226, 203, 0.55), transparent 40%),
    #f4f6f2;
}

.login-card {
  width: min(400px, 100%);
  padding: 38px 36px 28px;
  background: #ffffff;
  border: 1px solid #e9eee7;
  border-radius: 18px;
  box-shadow: 0 22px 55px rgba(61, 86, 66, 0.1);
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.login-brand-mark {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  color: #ffffff;
  background: #5d8064;
  border-radius: 11px;
  font-size: 19px;
}

.login-brand strong {
  color: #2d3b32;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: 1px;
}

.login-brand small {
  align-self: flex-end;
  margin-left: auto;
  color: #9aa59c;
  font-size: 10px;
  letter-spacing: 0.6px;
}

.login-heading {
  margin: 26px 0 22px;
}

.login-heading h1 {
  margin: 0;
  color: #2b3a31;
  font-size: 23px;
  font-weight: 600;
}

.login-heading p {
  margin-top: 8px;
  color: #8e9991;
  font-size: 12px;
}

.login-submit {
  width: 100%;
  margin-top: 4px;
  border-color: #5d8064;
  background: #5d8064;
}

.login-submit:hover,
.login-submit:focus {
  border-color: #4f7157;
  background: #4f7157;
}

.login-footer {
  margin-top: 24px;
  color: #b0b9b2;
  font-size: 11px;
  text-align: center;
}
</style>
