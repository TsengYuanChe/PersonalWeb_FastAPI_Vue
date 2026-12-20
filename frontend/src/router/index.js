import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AboutView from '@/views/AboutView.vue'
import JourneyView from '@/views/JourneyView.vue'
import ProjectView from '@/views/ProjectView.vue'
import { trackWebsiteVisit } from '@/services/websiteVisit'
import { useAuth } from '@/composables/admin/useAuth'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AdminLoginView from '@/views/admin/AdminLoginView.vue'
import AdminOverviewView from '@/views/admin/AdminOverviewView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { layout: 'home' } },
  { path: '/about', name: 'about', component: AboutView, meta: { layout: 'detail' } },
  {
    path: '/journey',
    name: 'journey',
    component: JourneyView,
    meta: { layout: 'detail' },
  },
  { path: '/project', name: 'project', component: ProjectView, meta: { layout: 'detail' } },
  { path: '/admin/login', name: 'admin-login', component: AdminLoginView, meta: { layout: 'admin-login' } },
  { path: '/admin', redirect: '/admin/overview' },
  {
    path: '/admin/overview',
    component: AdminLayout,
    meta: { layout: 'admin', requiresAuth: true },
    children: [{ path: '', name: 'admin-overview', component: AdminOverviewView }],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const { getToken } = useAuth()
  const authenticated = Boolean(getToken())
  if (to.matched.some((record) => record.meta.requiresAuth) && !authenticated) return '/admin/login'
  if (to.name === 'admin-login' && authenticated) return '/admin/overview'
})

// Track website visits after successful navigation
router.afterEach((to, from, failure) => {
  if (failure) return

  // Ignore query-only changes
  if (from.name !== undefined && to.path === from.path) return

  // Exclude admin pages
  if (to.path === '/admin' || to.path.startsWith('/admin/')) return

  // Send tracking request without blocking navigation
  void trackWebsiteVisit(to.path)
})

export default router
