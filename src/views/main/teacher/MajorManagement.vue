<template>
    <!-- 专业卡片区域 -->
    <div class="h-full mt-2 relative">
        <el-row :gutter="20">
            <el-col
                v-for="major in activeMajors"
                :key="major.id"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
                :xl="4">
                <el-card class="mb-2">
                    <template #header>
                        <div class="flex justify-between">
                            <span @click="gotoStudent(major.id||'')" class="hover:text-blue-400 hover:cursor-pointer">{{ major.name }}</span>
                        </div>
                    </template>
                    <div class=" text-gray-500 text-sm">
                        <p>专业ID: {{ major.id }}</p>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { useUserStore } from '@/stores/UserStore'
import { TeacherService } from '@/services/TeacherService'

const userS = useUserStore().userS
const route = useRoute()
const router=useRouter()

// 数据查询
const { data: broadsAndMajors, suspense: getAllBroads } = TeacherService.listBroadsAndMajors(
    userS.value?.id||'',!!userS.value?.id
)
await getAllBroads()

//当前选中大类管理
const activeBroadId = computed(() => {
    if (!route.params.broadId) return ''
    return route.params.broadId as string
})

const activeMajors = computed(() => {
    if (!activeBroadId.value) {
        return broadsAndMajors.value![0]?.majors || []
    }
    return (
        broadsAndMajors.value?.find((item) => item.broad?.id === activeBroadId.value)?.majors || []
    )
})

const gotoStudent=(majorId:string)=>{
    router.push(`/teacher/${activeBroadId.value}/major/${majorId}/student`)
}
</script>
