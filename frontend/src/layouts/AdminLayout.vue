<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuth } from '@/composables/admin/useAuth'

const router = useRouter()
const { clearAuth } = useAuth()

function logout() {
  clearAuth()
  router.replace('/admin/login')
}
</script>

<template>
  <div class="admin-layout">
    <header class="admin-header">
      <strong>Adam Tseng <span>/ Admin</span></strong>
      <div><span>Admin account</span><button type="button" @click="logout">Logout</button></div>
    </header>
    <aside class="admin-sidebar" aria-label="Admin navigation">
      <nav>
        <RouterLink to="/admin/overview" active-class="is-active"><i class="bi bi-speedometer2" aria-hidden="true"></i> Overview</RouterLink>
      </nav>
    </aside>
    <main class="admin-main"><RouterView /></main>
  </div>
</template>
