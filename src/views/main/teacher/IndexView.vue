<template>
    <el-container class="h-[90vh] relative">
        <a-i-helper/>
        <!-- 左侧导航栏 -->
        <el-aside class=" sidebar bg-primary-asidebgc flex flex-col items-center">
            <div v-if="!broadsAndMajors?.length" class="pt-[20px] bg-transparent text-primary-tc">当前暂无大类</div>
            <el-menu
                v-else
                :default-active="route.params.broadId || currentBroadIdR"
                @select="handleSelectMenu"
                class="text-primary-tc pt-5 pb-8">
                <el-menu-item
                    v-for="broadAndMajors in broadsAndMajors"
                    :key="broadAndMajors.broad?.id"
                    :index="broadAndMajors.broad?.id"
                    >
                    <span>{{ broadAndMajors.broad?.name }}</span>
                </el-menu-item>
            </el-menu>
        </el-aside>

        <!-- 主内容区 -->
        <el-main>
            <div class="bg-primary-bgc h-full w-full flex flex-col">
                <div>
                    <div v-if="!broadsAndMajors">
                        <el-empty description="暂无大类信息"></el-empty>
                    </div>
                    <el-tabs
                        v-else-if="!route.path.includes('apply')"
                        v-model="activeFunc"
                        @tab-click="handleTabClick">
                        <el-tab-pane name="majorManagement" label="专业管理"></el-tab-pane>
                    </el-tabs>
                </div>
                <div class=" flex-1">
                    <router-view></router-view>
                </div>
            </div>
        </el-main>
    </el-container>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/UserStore'
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { TeacherService } from '@/services/TeacherService'
import AIHelper from '@/views/aihelp/AIHelper.vue'
const router = useRouter()
const route = useRoute()
const userS = useUserStore().userS

//*带缓存的请求
const { data: broadsAndMajors, suspense: getAllBroads } = TeacherService.listBroadsAndMajors(userS.value?.id||'',!!userS.value?.id)
await getAllBroads()

const currentBroadIdR = ref(route.params.broadId || broadsAndMajors.value![0]?.broad?.id || '')
const handleSelectMenu = (index: string) => {
    if (!index) return
    currentBroadIdR.value = index
    router.push(`/teacher/${index}/major`)
}

//*路径初始化及选中大类变化时进行路由跳转
const initRoute = () => {
    if (!currentBroadIdR.value) return
    router.push({
        name: route.name,
        params: {
            broadId: currentBroadIdR.value
        }
    })
}
initRoute()
watch(currentBroadIdR, (newBroadId) => {
    if (!newBroadId) return
    const currentRouteName = route.name
    router.push({
        name: currentRouteName,
        params: {
            broadId: newBroadId
        }
    })
})
//*子标签页的跳转
const activeFunc = 'majorManagement'
const handleTabClick = () => {
    router.push(currentBroadIdR.value
                ? `/teacher/${currentBroadIdR.value}/major`
                : '/teacher/major')
}
</script>

<style scoped>
.sidebar {
    width: 14vw;
}

.el-menu{
    width: 100%;
 background-color: transparent;
}
.el-menu-item.is-active{
    background-color: var(--active-color);
    color:black
}
</style>
