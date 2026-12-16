<script setup>
import { ref } from 'vue'

defineProps({
  certification: {
    type: Object,
    required: true,
  },
})

const badgeFailed = ref(false)
</script>

<template>
  <article class="home-certification-row">
    <div class="home-certification-badge-wrapper">
      <img
        v-if="certification.badge && !badgeFailed"
        class="home-certification-badge"
        :src="certification.badge"
        :alt="`${certification.name} badge`"
        @error="badgeFailed = true"
      />
    </div>

    <div class="home-certification-content">
      <div class="home-certification-meta">
        <h3 class="home-certification-name">{{ certification.name }}</h3>
        <span class="home-certification-duration">
          {{ certification.issued }} — {{ certification.expires }}
        </span>
      </div>
      <p class="home-certification-issuer">{{ certification.issuer }}</p>
      <a
        v-if="certification.credential_url"
        class="home-certification-link"
        :href="certification.credential_url"
        target="_blank"
        rel="noopener noreferrer"
      >
        Verify Credential <span aria-hidden="true">↗</span>
      </a>
    </div>
  </article>
</template>
