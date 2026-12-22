<script setup lang="ts">
useAnalytics()
useConsoleEgg()

// Pages with their own look (the Did We Do app page) opt out with `ducks: false`
const route = useRoute()
</script>

<template>
  <main>
    <DuckFeet v-if="route.meta.ducks !== false" />
    <NuxtPage />
  </main>
</template>