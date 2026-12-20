<script setup lang="ts">
import { lenisOptions } from '@boot/lenis.boot'
import { Toaster } from '@components/ui/sonner'
import HomeStart from '@pages/home/HomeStart.page.vue'
import { VueLenis } from 'lenis/vue'
</script>

<template>
  <VueLenis root :options="lenisOptions" />
  <Toaster close-button position="top-right" theme="dark" rich-colors />
  <HomeStart />
</template>
