<template>
    <div class="student-management-container">
        <el-card v-for="(student, index) in activeStudents" :key="index" class="student-card">
            <el-row>
                <el-col :span="7">
                    <div class="student-name" @click.stop="toStudentApply(student.id || '')">
                        <div>
                            <el-icon><User /></el-icon>
                        </div>
                        {{ student.name }}
                    </div>
                </el-col>
                <el-col :span="3">
                    <el-tag>加权成绩:{{ student.course }}</el-tag>
                </el-col>
                <el-col :span="3">
                    <el-tag :type="student.verified === VERIFIED ? 'warning' : 'danger'">
                        {{ student.verified === VERIFIED ? '核定完成' : '未核定' }}
                    </el-tag>
                </el-col>
            </el-row>
        </el-card>
    </div>
</template>
<script setup lang="ts">
import { CollegeAdminService } from '@/services/CollegeAdminService'
import { toRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { User } from '@element-plus/icons-vue'
import { UNVERIFIED, VERIFIED } from '@/services/Const'
const route = useRoute()
const router = useRouter()
const activeBroadId = toRef(() => route.params.broadId as string)
const { data: activeStudents, suspense: getStudents } = CollegeAdminService.getAllStudents(
    activeBroadId,
    !!activeBroadId.value
)
await getStudents()
// const activeStudents = computed(() => {
//     if (!students.value) return []
//     return [...students.value]
activeStudents.value!.sort((a, b) => {
    if (a.verified === VERIFIED && b.verified === UNVERIFIED) return 1
    if (a.verified === UNVERIFIED && b.verified === VERIFIED) return -1
    return 0
})
// })

//*进入申请核查组件
const toStudentApply = (studentId: string) => {
    const path: string = route.path
    router.push(`${path}/${studentId}/apply`)
}
</script>
<style scoped>
.student-management-container {
    padding-top: 20px;
}
.student-card {
    margin-bottom: 10px;
    padding-left: 20px;
}
.student-card div {
    display: flex;
    align-items: center;
}
.student-name:hover {
    color: rgb(24, 156, 217);
    cursor: pointer;
}
</style>
