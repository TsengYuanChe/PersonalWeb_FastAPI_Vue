<script setup>
import { computed, ref } from 'vue'
import { pagePerformance } from '@/utils/admin/websiteStats'

const props = defineProps({ stats: { type: Object, required: true } })
const period = ref('yearly')
const rows = computed(() => pagePerformance(props.stats, period.value))
const names = { '/': 'Home', '/about': 'About', '/journey': 'Journey', '/project': 'Projects' }
const formatter = new Intl.NumberFormat('en-US')
</script>

<template>
  <section class="admin-panel admin-performance">
    <div class="admin-panel__heading">
      <h2>Page Performance</h2>
      <div class="admin-performance__toggle" role="group" aria-label="Page performance period">
        <button v-for="option in ['yearly', 'monthly']" :key="option" type="button" :aria-pressed="period === option" @click="period = option">{{ option === 'yearly' ? 'Yearly' : 'Monthly' }}</button>
      </div>
    </div>
    <p v-if="!rows.length" class="admin-empty">No tracked pages yet.</p>
    <div v-else class="admin-performance__list">
      <div v-for="row in rows" :key="row.path" class="admin-performance__row">
        <div class="admin-performance__labels"><div><strong>{{ names[row.path] || row.path }}</strong><span>{{ row.path }}</span></div><span>{{ formatter.format(row.views) }} Page Views · {{ row.percent.toFixed(1) }}%</span></div>
        <div class="admin-performance__track" role="img" :aria-label="`${row.path}: ${row.percent.toFixed(1)} percent of page views`"><span :style="{ width: `${row.percent}%` }"></span></div>
      </div>
    </div>
  </section>
</template>
