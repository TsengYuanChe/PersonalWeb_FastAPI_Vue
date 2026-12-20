<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  labels: { type: Array, required: true },
  values: { type: Array, required: true },
  type: { type: String, required: true },
})
const observed = computed(() => props.values.filter((value) => value !== null && value !== undefined))
const ceiling = computed(() => Math.max(2, Math.ceil(Math.max(0, ...observed.value) / 2) * 2))
const points = computed(() => props.values.map((value, index) => value === null || value === undefined ? null : ({
  x: 48 + (index + .5) * 700 / props.values.length,
  y: 204 - value / ceiling.value * 160,
  value,
  label: props.labels[index],
})))
const line = computed(() => points.value.filter(Boolean).map((point) => `${point.x},${point.y}`).join(' '))
const area = computed(() => points.value.filter(Boolean).length ? `48,204 ${line.value} ${points.value.filter(Boolean).at(-1).x},204` : '')
</script>

<template>
  <section class="admin-panel admin-chart" :aria-label="`${title}, ${subtitle}`">
    <div class="admin-panel__heading"><h2>{{ title }}</h2><span>{{ subtitle }}</span></div>
    <p v-if="!observed.length" class="admin-empty">No observed traffic for this period.</p>
    <template v-else>
      <div class="admin-chart__scroll">
        <svg viewBox="0 0 780 250" role="img" :aria-label="`${title}: page views by ${type === 'bar' ? 'month' : 'day'}`">
          <line v-for="tick in 3" :key="tick" x1="48" x2="748" :y1="204 - (tick - 1) * 80" :y2="204 - (tick - 1) * 80" class="admin-chart__grid" />
          <text v-for="tick in 3" :key="`label-${tick}`" x="39" :y="208 - (tick - 1) * 80" text-anchor="end" class="admin-chart__axis">{{ Math.round(ceiling * (tick - 1) / 2) }}</text>
          <template v-if="type === 'bar'">
            <template v-for="(point, index) in points" :key="index"><g v-if="point"><rect :x="point.x - 18" :y="point.y" width="36" :height="204 - point.y" rx="3" class="admin-chart__bar" /><rect :x="point.x - 18" y="44" width="36" height="160" class="admin-chart__hit"><title>{{ point.label }} {{ subtitle }}: {{ point.value }} Page Views</title></rect></g></template>
          </template>
          <template v-else>
            <polygon :points="area" class="admin-chart__area" />
            <polyline :points="line" class="admin-chart__line" />
            <template v-for="(point, index) in points" :key="index"><circle v-if="point" :cx="point.x" :cy="point.y" r="4" class="admin-chart__dot"><title>{{ subtitle }} {{ point.label }}: {{ point.value }} Page Views</title></circle></template>
          </template>
          <text v-for="(label, index) in labels" :key="index" :x="48 + (index + .5) * 700 / labels.length" y="232" text-anchor="middle" :class="['admin-chart__axis', { 'admin-chart__axis--future': values[index] === null }]">{{ type === 'bar' || (index + 1) % 5 === 0 || index === 0 ? label : '' }}</text>
        </svg>
      </div>
      <p class="visually-hidden">{{ points.filter(Boolean).map((point) => `${point.label}: ${point.value} page views`).join('; ') }}</p>
      <p class="admin-chart__axis-title">Page Views</p>
    </template>
  </section>
</template>
