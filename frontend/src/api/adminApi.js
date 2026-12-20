import { useAuth } from '@/composables/admin/useAuth'

const base = import.meta.env.VITE_ADMIN_API_BASE || 'https://api.adamtseng.com'
const { getToken, clearAuth } = useAuth()

async function send(path, options = {}, authenticated = false) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (authenticated) {
    const token = getToken()
    if (!token) throw new Error('Your session has expired. Please sign in again.')
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${base}${path}`, { ...options, headers })
  } catch {
    throw new Error('Unable to connect to the Admin service. Please try again.')
  }
  const body = await response.json().catch(() => null)
  if (response.status === 401) {
    if (authenticated) {
      clearAuth()
      window.location.assign('/admin/login')
      throw new Error('Your session has expired. Please sign in again.')
    }
    throw new Error('Invalid account name or password.')
  }
  if (!response.ok) throw new Error(body?.detail || body?.message || 'Admin service error. Please try again.')
  return body
}

export async function login(accountName, password) {
  const body = await send('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ account_name: accountName, password }),
  })
  if (typeof body?.access_token !== 'string' || !body.access_token || body.token_type?.toLowerCase() !== 'bearer') {
    throw new Error('Unexpected login response from the Admin service.')
  }
  return body.access_token
}

export function adminRequest(path, options) {
  return send(path, options, true)
}

export function getWebsiteVisitStats() {
  return adminRequest('/website-visits/stats?site_key=adamtseng')
}
