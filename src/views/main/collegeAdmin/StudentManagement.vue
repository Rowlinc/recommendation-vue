<template>
    <div class="pt-3 flex flex-col items-center relative h-full w-full">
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

        <table
            class="text-l border-separate border-spacing-y-5 border-spacing-x-[20px] text-center w-full">
            <thead>
                <tr>
                    <th>排名</th>
                    <th>姓名</th>
                    <th>加权成绩</th>
                    <th>是否核定完毕</th>
                    <th>最终成绩</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(student, index) in activePageData" :key="index">
                    <td>{{ index + 1 }}</td>
                    <td
                        class="hover:text-blue-400 hover:cursor-pointer"
                        @click.stop="toStudentApply(student.id || '')">
                        {{ student.name }}
                    </td>
                    <td>{{ student.course }}</td>
                    <td :style="{ color: student.verified === 0 ? 'red' : 'black' }">
                        {{ student.verified === 0 ? '未核定' : '已核定' }}
                    </td>
                    <td>{{ student.score === 0 ? '--' : student.score }}</td>
                </tr>
            </tbody>
        </table>
        <div class="absolute bottom-10 flex items-center justify-center gap-4">
            <button :disabled="thisPage === 1" class="bg-transparent border-none mr-[20px] hover:cursor-pointer hover:text-blue-400"
            @click="thisPage--">
                上一页
            </button>
            <div>
            <button
                :class="{ btn_active: i === thisPage }"
                v-for="i in totalPages"
                :key="i"
                class=" p-0 border-none bg-transparent pr-2 text-xl hover:cursor-pointer hover:text-blue-400"
                @click="thisPage = i">
                {{ i }}
            </button></div>
            <button :disabled="thisPage === totalPages" class="bg-transparent border-none hover:cursor-pointer hover:text-blue-400"
            @click="thisPage++">
                下一页
            </button>
        </div>

        <!-- <el-card v-if="true===false" v-for="(student, index) in activeStudents" :key="index" class="student-card">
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
        </el-card> -->
    </div>
</template>
<script setup lang="ts">
import { CollegeAdminService } from '@/services/CollegeAdminService'
import { computed, ref, toRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { UNVERIFIED, VERIFIED } from '@/services/Const'
const route = useRoute()
const router = useRouter()
const activeBroadId = toRef(() => route.params.broadId as string)
const activeMajorId = toRef(() => route.params.majorId as string)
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
const showUnverified = ref(true)
const students_unverified = computed(() => {
    if (!students.value) return []
    return students.value
        .filter((item) => item.verified === UNVERIFIED)
        .sort((a, b) => {
            return b.course! - a.course!
        })
})
const students_verified = computed(() => {
    if (!students.value) return []
    return students.value
        .filter((item) => item.verified === VERIFIED)
        .sort((a, b) => {
            if (a.score !== b.score) return b.score! - a.score!
            return b.course! - a.course!
        })
})
const activeStudents = computed(() => {
    if (showUnverified.value === true) return students_unverified.value
    return students_verified.value
})

const totalPages = computed(() => Math.ceil(activeStudents.value.length / 9))
const thisPage = ref(1)
const activePageData = computed(() => {
    const start = (thisPage.value - 1) * 9
    const end = start + 9
    return activeStudents.value.slice(start, end)
})

const buttonType_unverified = computed(() => {
    if (showUnverified.value) return { opacity: 1 }
    else return { opacity: 0.5 }
})
const buttonType_verified = computed(() => {
    if (showUnverified.value) return { opacity: 0.5 }
    else return { opacity: 1 }
})
watch([activeBroadId, activeMajorId], ([newB], [oldB]) => {
    showUnverified.value = true
    if (newB !== oldB) router.push(`/college-admin/${activeBroadId.value}/major`)
})

//*进入申请核查组件
const toStudentApply = (studentId: string) => {
    router.push(
        `/college-admin/${activeBroadId.value}/major/${activeMajorId.value}/student/${studentId}/apply` ||
            '/college-admin/major'
    )
}
</script>
<style scoped>
button.btn_active {
    color: #60a5fa;
    cursor: pointer;
}
.student-management-container {
    padding-top: 20px;
}
.show-student-btn {
    position: fixed;
    top: 110px;
    right: 60px;
    z-index: 1001;
}
</style>
