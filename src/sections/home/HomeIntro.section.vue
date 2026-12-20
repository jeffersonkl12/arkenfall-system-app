<script setup lang="ts">
import { Button } from '@components/ui/button'
import { TypographySubtitle, TypographyText, TypographyTitle } from '@components/ui/typography'
</script>

<template>
  <section class="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-4 py-16">
    <TypographyTitle as="h1" size="xl">Frontend template</TypographyTitle>
    <TypographySubtitle size="lg">Vue, TypeScript, Tailwind and shadcn-vue.</TypographySubtitle>
    <TypographyText tone="muted">
      Replace this section with the first screen of your project.
    </TypographyText>
    <Button as="a" href="https://shadcn-vue.com" target="_blank" rel="noreferrer">
      Browse components
    </Button>
  </section>
</template>
