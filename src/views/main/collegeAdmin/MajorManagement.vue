<template>
    <!-- 专业卡片区域 -->
    <div class="majors-container">
        <el-row :gutter="20">
            <el-col
                v-for="major in activeMajors"
                :key="major.id"
                :span="6">
                <el-card class="major-card">
                    <template #header>
                        <div class="card-header">
                            <span @click="gotoStudent(major.id||'')" class="major-name">{{ major.name }}</span>
                            <el-button-group>
                                <el-button
                                    type="danger"
                                    size="small"
                                    @click="handleDeleteMajor(major.id)">
                                    删除
                                </el-button>
                                <el-button
                                    type="primary"
                                    size="small"
                                    @click="handleChangeMajor(major.id)">
                                    修改
                                </el-button>
                            </el-button-group>
                        </div>
                    </template>
                    <div class="card-content">
                        <p>专业ID: {{ major.id }}</p>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <!-- 删除专业 -->
        <ChangeConfirm
            title="确定删除该专业?"
            v-model="showDeleteMajorDialog"
            :cancel_func="handleDeleteMajorCancel"
            :confirm_func="handleDeleteMajorConfirm"
            @keydown.enter.prevent />
        <!-- 修改专业 -->
        <ChangeConfirm
            title="修改专业"
            v-model="showChangeMajorDialog"
            :cancel_func="handleChangeMajorCancel"
            :confirm_func="handleChangeMajorConfirm"
            @keydown.enter.prevent>
            <el-form :model="changeMajorForm">
                <el-form-item prop="name" label="专业名称:">
                    <el-input
                        v-model="changeMajorForm.name"
                        placeholder="请输入专业新名称"
                        clearable />
                </el-form-item>
            </el-form>
        </ChangeConfirm>

        <!-- 添加专业按钮 -->
        <el-button class="add-button" type="default" circle @click="changeAddMajorBroadId">
            <el-icon><Plus /></el-icon>
        </el-button>
        <ChangeConfirm
            v-model="showAddMajorDialog"
            title="添加专业"
            :cancel_func="handleAddMajorCancel"
            :confirm_func="handleAddMajorConfirm"
            @keydown.enter.prevent>
            <el-form ref="addMajorFormRef" :model="addMajorForm">
                <el-form-item label="专业名称:" prop="name">
                    <el-input v-model="addMajorForm.name" placeholder="请输入专业名称" clearable />
                </el-form-item>
            </el-form>
        </ChangeConfirm>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { type FormInstance } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { ChangeMajorDTO, InsertMajorDTO } from '@/types'
import { CollegeAdminService } from '@/services/CollegeAdminService'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { useUserStore } from '@/stores/UserStore'
import { validator } from '@/components/checkFormat/validator'

const userS = useUserStore().userS
const route = useRoute()
const router=useRouter()

// 数据查询
const { data: broadsAndMajors, suspense: getAllBroads } = CollegeAdminService.getBroadsAndMajors(
    userS.value?.teaAdmCollegeId || ''
)
await getAllBroads()
const { mutateAsync: changeMajorF } = CollegeAdminService.changeMajor()
const { mutateAsync: insertMajorF } = CollegeAdminService.insertMajor()
const { mutateAsync: deleteMajorF } = CollegeAdminService.deleteMajor()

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
// const activeMajorId=ref('')
// const initRoute = () => {
//     if (!activeMajorId.value) return
//     router.push({
//         name: route.name,
//         params: {
//             majorId: activeMajorId.value
//         }
//     })
// }
// initRoute()

//*添加专业
const showAddMajorDialog = ref(false)
const addMajorFormRef = ref<FormInstance>()
const addMajorForm = ref<InsertMajorDTO>({})
const changeAddMajorBroadId = () => {
    if (!activeBroadId.value) return
    addMajorForm.value.broadId = activeBroadId.value
    showAddMajorDialog.value = true
}
const resetAddMajorForm = () => {
    addMajorFormRef.value?.resetFields()
    Object.assign(addMajorForm.value, {
        name: '',
        broadId: ''
    })
}
const handleAddMajorCancel = () => {
    showAddMajorDialog.value = false
    resetAddMajorForm()
}
const handleAddMajorConfirm = async () => {
    if (activeMajors.value.find((item) => item.name === addMajorForm.value.name)) {
        createMessageDialog('该专业已存在!')
        return
    }
    if (!addMajorForm.value.broadId) {
        createMessageDialog('请先选择大类!')
        resetAddMajorForm()
        showAddMajorDialog.value = false
        return
    }
    const result = validator.checkName(addMajorForm.value.name, 20)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '未知错误')
        return
    }
    try {
        await insertMajorF(addMajorForm.value)
    } finally {
        showAddMajorDialog.value = false
        resetAddMajorForm()
    }
    createElNotificationSuccess('添加成功')
}

//*删除专业
const showDeleteMajorDialog = ref(false)
const majorIdR = ref('')
const handleDeleteMajor = (majorId?: string) => {
    if (!majorId) return
    majorIdR.value = majorId
    showDeleteMajorDialog.value = true
}
const handleDeleteMajorCancel = () => {
    showDeleteMajorDialog.value = false
    majorIdR.value = ''
}
const handleDeleteMajorConfirm = async () => {
    try {
        await deleteMajorF(majorIdR.value)
    } finally {
        showDeleteMajorDialog.value = false
        majorIdR.value = ''
    }
    createElNotificationSuccess('删除成功')
}

//*修改专业
const showChangeMajorDialog = ref(false)
const changeMajorForm = ref<ChangeMajorDTO>({})
const handleChangeMajor = (majorId?: string) => {
    if (!majorId) return
    changeMajorForm.value.id = majorId
    showChangeMajorDialog.value = true
}
const handleChangeMajorCancel = () => {
    Object.assign(changeMajorForm.value, {})
    showChangeMajorDialog.value = false
}
const handleChangeMajorConfirm = async () => {
    if (!changeMajorForm.value.id) {
        createMessageDialog('请先选择专业!')
        Object.assign(changeMajorForm.value, {})
        showChangeMajorDialog.value = false
        return
    }
    const result = validator.checkName(changeMajorForm.value.name, 20)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '未知错误')
        return
    }
    try {
        await changeMajorF(changeMajorForm.value)
    } finally {
        Object.assign(changeMajorForm.value, {})
        showChangeMajorDialog.value = false
    }
    createElNotificationSuccess('修改完成!')
}





const gotoStudent=(majorId:string)=>{
    router.push(`/college-admin/${activeBroadId.value}/major/${majorId}/student`)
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
