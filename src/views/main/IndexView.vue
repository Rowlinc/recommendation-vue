<script setup lang="ts">
import HeaderView from './header/IndexView.vue'
</script>
<template>
    <HeaderView />
    <Suspense><RouterView /></Suspense>
</template>
<style scoped>
</style>
