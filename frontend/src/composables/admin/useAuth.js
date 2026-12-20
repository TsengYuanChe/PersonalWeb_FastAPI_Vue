import { computed, ref } from 'vue'

const storageKey = 'admin_access_token'
const token = ref(sessionStorage.getItem(storageKey))

function expired(value) {
  const payload = value?.split('.')[1]
  if (!payload) return false
  try {
    const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof data.exp === 'number' && data.exp * 1000 <= Date.now()
  } catch {
    return false
  }
}

function clearAuth() {
  token.value = null
  sessionStorage.removeItem(storageKey)
}

function getToken() {
  if (token.value && expired(token.value)) clearAuth()
  return token.value
}

function setToken(value) {
  token.value = value
  sessionStorage.setItem(storageKey, value)
}

export function useAuth() {
  return { isAuthenticated: computed(() => Boolean(getToken())), getToken, setToken, clearAuth }
}
