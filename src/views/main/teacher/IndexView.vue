<template>
    <el-container class="admin-layout">
        <!-- 左侧导航栏 -->
        <el-aside class="sidebar">
            <div v-if="!broadsAndMajors?.length" class="no-broad-tip">当前暂无大类</div>
            <el-menu
                v-else
                :default-active="route.params.broadId || currentBroadIdR"
                @select="handleSelectMenu">
                <el-menu-item
                    v-for="broadAndMajors in broadsAndMajors"
                    :key="broadAndMajors.broad?.id"
                    :index="broadAndMajors.broad?.id"
                    class="sidebar-menu-item">
                    <span>{{ broadAndMajors.broad?.name }}</span>
                </el-menu-item>
            </el-menu>
        </el-aside>

        <!-- 主内容区 -->
        <el-main>
            <div class="main-container">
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
                <div>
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
.admin-layout {
    height: 90vh;
}
.sidebar {
    padding-top: 5vh;
    width: var(--left-nav-width);
    background-color: var(--main-theme-color);
}

.no-broad-tip {
    background-color: var(--main-theme-color);
    color: white;
    padding: 20px;
    text-align: center;
}
.sidebar-menu-item {
    background-color: var(--main-theme-color);
    color: white;
}

.sidebar-menu-item:hover {
    background-color: var(--main-theme-change-color);
}

.sidebar-menu-item.is-active {
    background-color: var(--main-theme-change-color);
}

.setting-icon {
    width: 100%;
    color: white;
}

.sidebar-menu-item.is-active .setting-icon {
    color: white;
}

.sidebar-footer {
    padding: 20px;
    margin: auto;
    border: solid 0 1px rgba(255, 255, 255, 0.1);
}

.add-broad-btn {
    width: 100%;
}

.main-container {
    padding: 20px;
}
</style>
