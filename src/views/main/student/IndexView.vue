<template>
    <el-container class=" h-[90vh]">
        <AIHelper/>
        <!-- 左侧导航 -->
        <el-aside class="bg-primary-asidebgc sidebar">
            <el-menu class=" pt-5 bg-primary-asidebgc" :default-active="activeMenu" @select="handleMenuSelect">
                <el-menu-item  index="apply">
                    <el-icon><Document /></el-icon>
                    <span>申请管理</span>
                </el-menu-item>
                <el-menu-item index="profile">
                    <el-icon><User /></el-icon>
                    <span>个人信息</span>
                </el-menu-item>
            </el-menu>
        </el-aside>

        <!-- 主内容区 -->
        <el-main class="bg-primary-bgc">
            <el-tabs v-if="!route.path.endsWith('profile')&&!route.path.endsWith('docs')" v-model="activeRootNodeId">
                <el-tab-pane v-for="(node,index) in rootNodes" :key="index" :name="node.rootNodeId" :label="node.rootNodeName"/>
            </el-tabs>
            <!-- 使用 router-view 替代条件渲染 -->
            <router-view></router-view>
        </el-main>
    </el-container>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Document, User } from '@element-plus/icons-vue'
import { StudentService } from '@/services/StudentService'
import { useUserStore } from '@/stores/UserStore'
import AIHelper from '@/views/aihelp/AIHelper.vue'

//获取路由信息
const route = useRoute()
//执行路由操作
const router = useRouter()
const userS=useUserStore().userS

const { data: rootNodes, suspense: getRootNodes } = StudentService.getRootNodesAndApplies()
await getRootNodes()

const activeRootNodeId = ref(route.params.rootNodeId||rootNodes.value![0]?.rootNodeId || '')
const activeStudentId=ref(route.params.studentId||userS.value?.id||'')

watch(activeRootNodeId,(newValue)=>{
    router.push({
            name: 'student-apply',
            params: {
                rootNodeId: newValue
            }
        })
})

// 根据当前路由计算激活的菜单
const activeMenu = computed(() => {
    if (route.path.endsWith('apply')) {
        return 'apply'
    } else if (route.path.endsWith('profile')) {
        return 'profile'
    }
    return 'apply' // 默认
})

// 菜单选择处理
const handleMenuSelect = (index: string) => {
    if (!index) return
    switch (index) {
        case 'apply':
            // 如果是申请管理，跳转到默认节点
            if (activeRootNodeId.value) {
                // 保持当前节点
                router.push(`/student/${activeStudentId.value}/rootNode/${activeRootNodeId.value}/apply`)
            } else if (rootNodes.value) {
                // 没有节点，跳转到申请首页
                router.push(`/student/${activeStudentId.value}/rootNode/${rootNodes.value[0]?.rootNodeId}/apply`)
            } else {
                router.push(`/student/${activeStudentId.value}/rootNode/apply`)
            }
            break
        case 'profile':
            router.push(`/student/${activeStudentId.value}/profile`)
            break
        default:
            router.push(`/student/${activeStudentId.value}/rootNode/apply`)
            break
    }
}
</script>

<style scoped>
.sidebar {
    width: 14vw;
}
.el-menu{
    background-color: transparent;
}
.el-menu-item.is-active{
    background-color: var(--active-color);
    color: black;
}
.el-main{
    padding-top: 20px;
    padding-left: 40px;
}
</style>
