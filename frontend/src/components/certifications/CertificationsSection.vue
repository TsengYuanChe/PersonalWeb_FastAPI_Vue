<script setup>
import CertificationItem from '@/components/certifications/CertificationItem.vue'

defineProps({
  certifications: {
    type: Array,
    default: () => [],
  },
})
</script>

<template>
  <section
    v-if="certifications.length"
    id="certifications"
    class="certifications-section home-section"
    aria-labelledby="certifications-heading"
  >
    <div class="section-heading">
      <h2 id="certifications-heading" class="fw-bold">Certifications</h2>
    </div>

    <div class="home-certification-list">
      <CertificationItem
        v-for="certification in certifications"
        :key="`${certification.name}-${certification.issued}`"
        :certification="certification"
      />
    </div>
  </section>
</template>
