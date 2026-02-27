<script setup lang="ts">
// import { ref, watch } from 'vue';
import HeaderView from './header/IndexView.vue'
// const themeSave=localStorage.getItem('theme')
// const isDark=ref(themeSave==='dark')
// watch(isDark,(newValue)=>{
//     localStorage.setItem('theme',newValue?'dark':'light')
// })

</script>
<template>
    <!-- <div :class="{dark: isDark}" class="h-full w-full">
        <button
        :class="isDark?'text-dark-tc':'text-primary-tc'"
        class="text-2xl
        border-none bg-transparent
        fixed top-6 left-1/2 z-50 cursor-pointer"
        style="outline: none;"
        @click.stop="isDark=!isDark">{{ isDark ? '夜间模式':'日间模式' }}</button> -->
    <HeaderView />
    <Suspense><RouterView /></Suspense>
    <!-- </div> -->
</template>
<style scoped>
.asd{
    color: #929599
}
</style>
