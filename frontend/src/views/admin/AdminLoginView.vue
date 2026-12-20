<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { login } from '@/api/adminApi'
import { useAuth } from '@/composables/admin/useAuth'

const router = useRouter()
const { setToken } = useAuth()
const accountName = ref('')
const password = ref('')
const visible = ref(false)
const pending = ref(false)
const error = ref('')

async function submit() {
  if (pending.value) return
  error.value = ''
  if (!accountName.value.trim() || !password.value) {
    error.value = 'Enter your account name and password.'
    return
  }
  pending.value = true
  try {
    setToken(await login(accountName.value.trim(), password.value))
    password.value = ''
    await router.replace('/admin/overview')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Sign in failed. Please try again.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="admin-login">
    <div class="admin-login__content">
      <div class="admin-login__intro">
        <span class="admin-login__shield bi bi-shield-lock" aria-hidden="true"></span>
        <p class="admin-login__brand">Adam Tseng</p>
        <h1>Admin Portal</h1>
        <p class="admin-login__subtitle">Sign in to manage your workspace.</p>
      </div>

      <form class="admin-login__form" @submit.prevent="submit">
        <div class="admin-login__feedback" aria-live="polite">
          <p v-if="error" class="admin-login__error" role="alert">
            <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
            <span>{{ error }}</span>
          </p>
        </div>

        <div class="admin-login__field">
          <label for="admin-account">Account Name</label>
          <div class="admin-login__input-wrap">
            <i class="bi bi-person" aria-hidden="true"></i>
            <input id="admin-account" v-model="accountName" autocomplete="username" required :disabled="pending" :aria-invalid="Boolean(error)" />
          </div>
        </div>

        <div class="admin-login__field">
          <label for="admin-password">Password</label>
          <div class="admin-login__input-wrap">
            <i class="bi bi-lock" aria-hidden="true"></i>
            <input id="admin-password" v-model="password" :type="visible ? 'text' : 'password'" autocomplete="current-password" required :disabled="pending" :aria-invalid="Boolean(error)" />
            <button class="admin-login__visibility" type="button" :aria-label="visible ? 'Hide password' : 'Show password'" :aria-pressed="visible" @click="visible = !visible">
              <i :class="visible ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <button class="admin-login__submit" type="submit" :disabled="pending">
          <span v-if="pending" class="admin-login__spinner" aria-hidden="true"></span>
          {{ pending ? 'Signing in…' : 'Sign In' }}
        </button>
      </form>

      <RouterLink class="admin-login__back" to="/">
        <i class="bi bi-arrow-left" aria-hidden="true"></i> Back to Portfolio
      </RouterLink>
      <small class="admin-login__copyright">© {{ new Date().getFullYear() }} Adam Tseng</small>
    </div>
  </main>
</template>
