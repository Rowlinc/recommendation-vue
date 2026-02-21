<template>
    <!-- 专业卡片区域 -->
    <div class="majors-container">
        <el-row :gutter="20">
            <el-col
                v-for="major in activeMajors"
                :key="major.id"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
                :xl="4">
                <el-card class="major-card">
                    <template #header>
                        <div class="card-header">
                            <span @click="gotoStudent(major.id||'')" class="major-name">{{ major.name }}</span>
                        </div>
                    </template>
                    <div class="card-content">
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

<style scoped>
.broad-management {
    padding: 20px;
}

.broad-nav {
    position: relative;
    /* margin-bottom: 20px; */
}

.add-broad-button {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1000;
}

.majors-container {
    margin-top: 20px;
    position: relative;
    min-height: 300px;
}

.major-card {
    margin-bottom: 20px;
    transition: all 0.3s; /*css属性不会立刻生效而是0.3s内平滑过渡到新值*/
}

.major-card:hover {
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
}

.card-header {
    display: flex;
    justify-content: space-between; /*子项均匀分布,第一个子项紧贴左边,最后一个子项紧贴右边,其他的均匀分布*/
    align-items: center;
}

.major-name:hover{
    color: var(--name-hover-color);
    cursor: pointer;
}
.card-content {
    font-size: 12px;
    color: #999;
}

.add-button {
    position: fixed;
    bottom: 60px;
    right: 60px;
    width: 60px;
    height: 60px;
    font-size: 24px;
    z-index: 1001;
    box-shadow: var(--add-btn-shadow);
}
</style>
