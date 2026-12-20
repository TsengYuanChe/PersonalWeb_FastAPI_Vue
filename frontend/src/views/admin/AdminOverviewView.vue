<script setup>
import { computed, onMounted, ref } from 'vue'
import { getWebsiteVisitStats } from '@/api/adminApi'
import TrafficChart from '@/components/admin/TrafficChart.vue'
import PagePerformance from '@/components/admin/PagePerformance.vue'
import { months, normalizeWebsiteStats, observedCounts, reportingTimezone, todayInReportingTimezone } from '@/utils/admin/websiteStats'

const stats = ref(null)
const loading = ref(false)
const error = ref('')
const today = todayInReportingTimezone()
const formatter = new Intl.NumberFormat('en-US')
const monthLabel = computed(() => stats.value ? `${months[stats.value.month - 1]} ${stats.value.year}` : '')
const monthly = computed(() => stats.value ? observedCounts(stats.value, today, 'monthly') : [])
const daily = computed(() => stats.value ? observedCounts(stats.value, today, 'daily') : [])
const sameMonth = computed(() => stats.value?.year === today.year && stats.value?.month === today.month)
const metrics = computed(() => stats.value ? [
  { icon: 'bi-calendar3', title: 'Yearly Page Views', value: formatter.format(stats.value.pages.total.yearly), note: String(stats.value.year) },
  { icon: 'bi-calendar-month', title: 'Monthly Page Views', value: formatter.format(stats.value.pages.total.monthly[stats.value.month - 1]), note: monthLabel.value },
  { icon: 'bi-calendar-day', title: "Today's Page Views", value: sameMonth.value && stats.value.pages.total.daily[today.day - 1] !== undefined ? formatter.format(stats.value.pages.total.daily[today.day - 1]) : '—', note: sameMonth.value ? `${months[today.month - 1]} ${today.day}, ${today.year}` : `Unavailable · ${reportingTimezone}` },
  { icon: 'bi-file-earmark-text', title: 'Tracked Pages', value: formatter.format(Object.keys(stats.value.pages).filter((path) => path !== 'total').length), note: 'All pages' },
] : [])

async function refresh() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    stats.value = normalizeWebsiteStats(await getWebsiteVisitStats())
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Unable to load website statistics.'
  } finally {
    loading.value = false
  }
}

onMounted(refresh)
</script>

<template>
  <section class="admin-overview">
    <div class="admin-overview__heading"><div><h1>Overview</h1><p>Website traffic and analytics</p></div><button type="button" :disabled="loading" @click="refresh"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i> {{ loading ? 'Refreshing…' : 'Refresh' }}</button></div>
    <p v-if="error" class="admin-overview__error" role="alert"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ error }} <button type="button" :disabled="loading" @click="refresh">Retry</button></p>
    <div v-if="loading && !stats" class="admin-metrics" role="status" aria-label="Loading website statistics"><div v-for="index in 4" :key="index" class="admin-panel admin-metric admin-metric--loading"></div></div>
    <template v-if="stats">
      <section aria-label="Summary Metrics" class="admin-metrics"><div v-for="metric in metrics" :key="metric.title" class="admin-panel admin-metric"><i :class="`bi ${metric.icon}`" aria-hidden="true"></i><p>{{ metric.title }}</p><strong>{{ metric.value }}</strong><small>{{ metric.note }}</small></div></section>
      <TrafficChart title="Monthly Traffic" :subtitle="String(stats.year)" :labels="months" :values="monthly" type="bar" />
      <TrafficChart title="Daily Traffic" :subtitle="monthLabel" :labels="daily.map((_, index) => String(index + 1))" :values="daily" type="line" />
      <PagePerformance :stats="stats" />
    </template>
  </section>
</template>
