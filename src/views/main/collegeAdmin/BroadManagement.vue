<template>
    <div class="broad-management">
        <!-- 顶部大类导航 -->
        <div class="broad-nav">
            <div v-if="!broadsAndMajors">
                <el-empty description="暂无学院数据,请先添加学院"></el-empty>
            </div>
            <el-tabs v-model="activeBroadId">
                <el-tab-pane
                    v-for="broad in broadsAndMajors"
                    :key="broad.broad?.id"
                    :name="broad.broad?.id"
                    :label="broad.broad?.name">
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
                                            <span>{{ major.name }}</span>
                                            <el-button
                                                type="danger"
                                                size="small"
                                                @click="handleDeleteMajor(major.id)">
                                                删除
                                            </el-button>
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
                            :confirm_func="handleDeleteMajorConfirm" />

                        <!-- 添加专业按钮 -->
                        <el-button
                            class="add-button"
                            type="default"
                            circle
                            @click="changeAddMajorBroadId">
                            <el-icon><Plus /></el-icon>
                        </el-button>
                    </div>
                </el-tab-pane>
            </el-tabs>

            <!-- 增删大类按钮 -->
            <el-button-group class="add-broad-button">
                <el-button type="danger" @click="changeDeleteBroadId">删除大类</el-button>
                <el-button type="primary" @click="changeAddBroadCollegeId">添加大类</el-button>
            </el-button-group>
        </div>

        <!-- 删除大类 -->
        <ChangeConfirm
            title="删除大类"
            v-model="showDeleteBroadDialog"
            :cancel_func="handleDeleteBroadCancel"
            :confirm_func="handleDeleteBroadConfirm"
            @keydown.enter.prevent />

        <!-- 添加大类 -->
        <ChangeConfirm
            title="添加大类"
            v-model="showAddBroadDialog"
            :cancel_func="handleAddBroadCancel"
            :confirm_func="handleAddBroadConfirm"
            @keydown.enter.prevent>
            <el-form ref="addBroadFormRef" :model="addBroadForm">
                <el-form-item label="大类名称:" prop="name">
                    <el-input v-model="addBroadForm.name" placeholder="请输入大类名称" />
                </el-form-item>
            </el-form>
        </ChangeConfirm>

        <!-- 添加大类对话框 -->
        <!-- <el-dialog v-model="showAddBroadDialog" title="添加大类" width="400px">
            <el-form ref="broadFormRef" :model="broadForm" label-width="80px">
                <el-form-item label="大类名称" prop="name">
                    <el-input v-model="broadForm.name" placeholder="请输入大类名称" />
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="showAddBroadDialog = false">取消</el-button>
                    <el-button type="primary" @click="handleAddBroad">确认</el-button>
                </span>
            </template>
        </el-dialog> -->

        <!-- <el-dialog title="确定删除专业?" v-model="showDeleteMajorDialog">
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="showDeleteMajorDialog = false">取消</el-button>
            <el-button
              type="primary"
              @click="deleteMajor(majorIdR)"
            >
              确认
            </el-button>
          </span>
        </template>
      </el-dialog> -->
        <!-- 添加专业 -->
        <ChangeConfirm
            v-model="showAddMajorDialog"
            title="添加专业"
            :cancel_func="handleAddMajorCancel"
            :confirm_func="handleAddMajorConfirm"
            @keydown.enter.prevent>
            <el-form ref="addMajorFormRef" :model="addMajorForm">
                <el-form-item label="专业名称:" prop="name">
                    <el-input v-model="addMajorForm.name" placeholder="请输入专业名称" />
                </el-form-item>
            </el-form>
        </ChangeConfirm>

        <!-- 添加专业对话框 -->
        <!-- <el-dialog v-model="showAddMajorDialog" title="添加专业" width="400px">
            <el-form ref="majorFormRef" :model="majorForm" label-width="80px">
                <el-form-item label="专业名称" prop="name">
                    <el-input v-model="majorForm.name" placeholder="请输入专业名称" />
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="showAddMajorDialog = false">取消</el-button>
                    <el-button type="primary" @click="handleAddMajor">确认</el-button>
                </span>
            </template>
        </el-dialog> -->
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { type FormInstance } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { InsertBroadDTO, InsertMajorDTO } from '@/types'
import { CollegeAdminService } from '@/services/CollegeAdminService'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { useUserStore } from '@/stores/UserStore'

const userS = useUserStore().userS

// 数据查询
const { data: broadsAndMajors, suspense: getAllBroads } = CollegeAdminService.getBroadsAndMajors(
    userS.value?.teaAdmCollegeId || ''
)
await getAllBroads()
const { mutateAsync: insertBroadF } = CollegeAdminService.insertBroad()
const { mutateAsync: insertMajorF } = CollegeAdminService.insertMajor()
const { mutateAsync: deleteMajorF } = CollegeAdminService.deleteMajor()
const { mutateAsync: deleteBroadF } = CollegeAdminService.deleteBroad()

//当前选中大类管理
const activeBroadId = ref<string>(broadsAndMajors.value![0]?.broad?.id || '')

// 当前大类的专业数据
// const { data: broadMessageData, refetch: refetchBroadMessage } =
//     CollegeAdminService.getAllMessageByBroadId(
//         toRef(() => activeBroadId.value),
//         toRef(() => !!activeBroadId.value)
//     )

// 计算属性
// const broads = computed(() => broadsData.value || [])
const activeMajors = computed(() => {
    return broadsAndMajors.value?.find((item) => item.broad?.id === activeBroadId.value)?.majors
})

// 监听大类数据变化，设置默认选中
// watch(
//     () => broads.value,
//     (newBroads) => {
//         if (newBroads.length > 0 && !activeBroadId.value) {
//             activeBroadId.value = newBroads[0]?.broadAndStudents?.broad?.id || ''
//         }
//     },
//     { immediate: true }
// )

// 处理大类切换
//   const handleTabClick = () => {
//     if (activeBroadId.value) {
//       refetchBroadMessage()
//     }
//   }
// watch(
//     () => activeBroadId.value,
//     (newBroadId) => {
//         if (newBroadId) {
//             refetchBroadMessage()
//         }
//     }
// )

//*删除大类
const showDeleteBroadDialog = ref(false)
const deleteBroadId = ref('')
const changeDeleteBroadId = () => {
    deleteBroadId.value = activeBroadId.value
    showDeleteBroadDialog.value = true
}
const handleDeleteBroadCancel = () => {
    deleteBroadId.value = ''
    showDeleteBroadDialog.value = false
}
const handleDeleteBroadConfirm = async () => {
    if (!deleteBroadId.value) return
    if (activeMajors.value!.length > 0) {
        console.log('操')
        createMessageDialog('不允许删除存在专业的大类,请先删除专业!')
        deleteBroadId.value = ''
        showDeleteBroadDialog.value = false
        return
    }
    try {
        await deleteBroadF(deleteBroadId.value)
    } finally {
        deleteBroadId.value = ''
        showDeleteBroadDialog.value = false
    }
    createElNotificationSuccess('删除成功!')
}

//*添加大类
const showAddBroadDialog = ref(false)
const addBroadFormRef = ref<FormInstance>()
const addBroadForm = ref<InsertBroadDTO>({})
const changeAddBroadCollegeId = () => {
    if (!userS.value?.teaAdmCollegeId) return
    showAddBroadDialog.value = true
    addBroadForm.value.collegeId = userS.value?.teaAdmCollegeId
}
const resetAddBroadForm = () => {
    addBroadFormRef.value?.resetFields()
    Object.assign(addBroadForm, {
        name: '',
        collegeId: ''
    })
}
const handleAddBroadCancel = () => {
    resetAddBroadForm()
    showAddBroadDialog.value = false
}
const handleAddBroadConfirm = async () => {
    if (!(addBroadForm.value.collegeId && addBroadForm.value.name)) {
        createMessageDialog('您有项目未填写!')
        return
    }
    try {
        await insertBroadF(addBroadForm.value)
    } finally {
        resetAddBroadForm()
        showAddBroadDialog.value = false
    }
    createElNotificationSuccess('大类添加成功!')
}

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
    Object.assign(addBroadForm, {
        name: '',
        broadId: ''
    })
}
const handleAddMajorCancel = () => {
    showAddMajorDialog.value = false
    resetAddMajorForm()
}
const handleAddMajorConfirm = async () => {
    if (!(addMajorForm.value.broadId && addMajorForm.value.name)) {
        createMessageDialog('您有项目未填写!')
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
    showDeleteMajorDialog.value = true
    majorIdR.value = majorId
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
    box-shadow: 0 2px 12px 0 rgba(31, 98, 213, 0.1);
}
</style>
