<template>
    <div class="student-management-container">
        <el-button-group class="show-student-btn">
            <el-button
                size="small"
                type="danger"
                @click="showUnverified = true"
                :style="buttonType_unverified">
                未核定
            </el-button>
            <el-button
                size="small"
                type="primary"
                @click="showUnverified = false"
                :style="buttonType_verified">
                已核定
            </el-button>
        </el-button-group>
        <el-card v-for="(student, index) in activeStudents" :key="index" class="student-card">
            <el-row>
                <el-col :span="1">
                    <div>{{ index+1 }}</div>
                </el-col>
                <el-col :span="6">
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
import { computed, ref, toRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { User } from '@element-plus/icons-vue'
import { UNVERIFIED, VERIFIED } from '@/services/Const'
const route = useRoute()
const router = useRouter()
const activeBroadId = toRef(() => route.params.broadId as string)
const activeMajorId=toRef(()=>route.params.majorId as string)
const { data: students, suspense: listStudents } = CollegeAdminService.listAllStudentsInMajor(
    activeMajorId,
    !!activeMajorId.value
)
await listStudents()
// students.value!.sort((a, b) => {
//     if (a.verified === VERIFIED && b.verified === UNVERIFIED) return 1
//     if (a.verified === UNVERIFIED && b.verified === VERIFIED) return -1
//     return 0
// })

//*审核/未审核
const showUnverified=ref(true)
const students_unverified=computed(()=>{
    if(!students.value)return []
    return students.value.filter(item=>item.verified===UNVERIFIED).sort((a,b)=>{
        return b.course!-a.course!
    })
})
const students_verified=computed(()=>{
    if(!students.value)return []
    return students.value.filter(item=>item.verified===VERIFIED).sort((a,b)=>{
        if(a.score!==b.score)return b.score!-a.score!
        return b.course!-a.course!
    })
})
const activeStudents=computed(()=>{
    if(showUnverified.value===true)return students_unverified.value
    return students_verified.value
})
const buttonType_unverified = computed(() => {
    if (showUnverified.value) return { opacity: 1 }
    else return { opacity: 0.5 }
})
const buttonType_verified = computed(() => {
    if (showUnverified.value) return { opacity: 0.5 }
    else return { opacity: 1 }
})
watch([activeBroadId,activeMajorId], ([newB],[oldB]) => {
    showUnverified.value = true
    if(newB!==oldB)router.push(`/college-admin/${activeBroadId.value}/major`)
})

//*进入申请核查组件
const toStudentApply = (studentId: string) => {
    router.push(`/college-admin/${activeBroadId.value}/major/${activeMajorId.value}/student/${studentId}/apply`||'/college-admin/major')
}
</script>
<style scoped>
.student-management-container {
    padding-top: 20px;
}
.show-student-btn{
    position: fixed;
    top: 110px;
    right: 60px;
    z-index: 1001;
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
    color: var(--name-hover-color);
    cursor: pointer;
}
</style>
