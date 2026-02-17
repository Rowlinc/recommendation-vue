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
                    <el-dropdown trigger="click" @command="handleBroadChange">
                        <el-icon class="setting-icon"><Setting /></el-icon>
                        <template #dropdown>
                            <el-dropdown-item
                                :command="{ action: 'delete', broadId: broadAndMajors.broad?.id }">
                                删除
                            </el-dropdown-item>
                            <el-dropdown-item
                                :command="{ action: 'change', broadId: broadAndMajors.broad?.id }">
                                修改
                            </el-dropdown-item>
                        </template>
                    </el-dropdown>
                </el-menu-item>
            </el-menu>
            <ChangeConfirm
                title="确定删除该大类吗?"
                v-model="showDeleteBroadDialog"
                :cancel_func="handleDeleteBroadCancel"
                :confirm_func="handleDeleteBroadConfirm"
                @keydown.enter.prevent>
                需要先清空所有的学生,导师和专业
            </ChangeConfirm>
            <ChangeConfirm
                title="修改大类"
                v-model="showChangeBroadDialog"
                :cancel_func="handleChangeBroadCancel"
                :confirm_func="handleChangeBroadConfirm">
                <el-form :model="changeBroadForm">
                    <el-form-item prop="name" label="大类名称:">
                        <el-input
                            v-model="changeBroadForm.name"
                            placeholder="请输入新的大类名称"
                            clearable />
                    </el-form-item>
                </el-form>
            </ChangeConfirm>
            <div class="sidebar-footer">
                <el-button @click="handleBroadAdd" class="add-broad-btn">添加大类</el-button>
            </div>
            <ChangeConfirm
                title="添加大类"
                v-model="showAddBroadDialog"
                :cancel_func="handleAddBroadCancel"
                :confirm_func="handleAddBroadConfirm"
                @keydown.enter.prevent>
                <el-form :model="addBroadForm">
                    <el-form-item prop="name" label="大类名称:">
                        <el-input
                            v-model="addBroadForm.name"
                            placeholder="请输入大类名称"
                            clearable />
                    </el-form-item>
                </el-form>
            </ChangeConfirm>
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
                        <el-tab-pane name="ruleManagement" label="规则管理"></el-tab-pane>
                        <el-tab-pane name="studentManagement" label="学生评审"></el-tab-pane>
                        <el-tab-pane name="teacherManagement" label="导员管理"></el-tab-pane>
                        <el-tab-pane name="resetPassword" label="重置用户密码"></el-tab-pane>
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
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { validator } from '@/components/checkFormat/validator'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { CollegeAdminService } from '@/services/CollegeAdminService'
import { useUserStore } from '@/stores/UserStore'
import type { ChangeBroadDTO, InsertBroadDTO } from '@/types'
import { Setting } from '@element-plus/icons-vue'
import type { TabsPaneContext } from 'element-plus'
import { computed, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()
const userS = useUserStore().userS

//*带缓存的请求
const { data: broadsAndMajors, suspense: getAllBroads } = CollegeAdminService.getBroadsAndMajors(
    userS.value?.teaAdmCollegeId || ''
)
await getAllBroads()
const { mutateAsync: deleteBroadF } = CollegeAdminService.deleteBroad()
const { mutateAsync: changeBroadF } = CollegeAdminService.changeBroad()
const { mutateAsync: insertBroadF } = CollegeAdminService.insertBroad()

const currentBroadIdR = ref(route.params.broadId || broadsAndMajors.value![0]?.broad?.id || '')
const handleSelectMenu = (index: string) => {
    if (!index) return
    currentBroadIdR.value = index
    router.push(`/college-admin/${index}/major`)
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

//*对大类的删改
const showDeleteBroadDialog = ref(false)
const deleteBroadId = ref('')
const showChangeBroadDialog = ref(false)
const changeBroadForm = ref<ChangeBroadDTO>({})
const handleBroadChange = (command: { action: string; broadId: string }) => {
    switch (command.action) {
        case 'delete':
            showDeleteBroadDialog.value = true
            deleteBroadId.value = command.broadId
            break
        case 'change':
            showChangeBroadDialog.value = true
            changeBroadForm.value.id = command.broadId
            break
    }
}

//*删除大类
const handleDeleteBroadCancel = () => {
    deleteBroadId.value = ''
    showDeleteBroadDialog.value = false
}
const handleDeleteBroadConfirm = async () => {
    if (!deleteBroadId.value) return
    try {
        await deleteBroadF(deleteBroadId.value)
    } finally {
        deleteBroadId.value = ''
        showDeleteBroadDialog.value = false
    }
    createElNotificationSuccess('大类删除成功!')
}

//*修改大类名字
const handleChangeBroadCancel = () => {
    Object.assign(changeBroadForm, {})
    showChangeBroadDialog.value = false
}
const handleChangeBroadConfirm = async () => {
    if (!changeBroadForm.value.id) {
        createMessageDialog('请先选择大类!')
        Object.assign(changeBroadForm, {})
        showChangeBroadDialog.value = false
        return
    }
    const result = validator.checkName(changeBroadForm.value.name, 15)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '未知错误')
        return
    }
    try {
        await changeBroadF(changeBroadForm.value)
    } finally {
        Object.assign(changeBroadForm, {})
        showChangeBroadDialog.value = false
    }
    createElNotificationSuccess('修改成功!')
}

//*添加大类
const showAddBroadDialog = ref(false)
const addBroadForm = ref<InsertBroadDTO>({})
const handleBroadAdd = () => {
    addBroadForm.value!.collegeId = userS.value?.teaAdmCollegeId
    showAddBroadDialog.value = true
}
const handleAddBroadCancel = () => {
    Object.assign(addBroadForm, {})
    showAddBroadDialog.value = false
}
const handleAddBroadConfirm = async () => {
    if (!addBroadForm.value.collegeId) {
        createMessageDialog('请先选择学院!')
        Object.assign(addBroadForm, {})
        showAddBroadDialog.value = false
        return
    }
    const result = validator.checkName(addBroadForm.value.name, 15)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '未知错误')
        return
    }
    try {
        await insertBroadF(addBroadForm.value)
    } finally {
        Object.assign(addBroadForm, {})
        showAddBroadDialog.value = false
    }
    createElNotificationSuccess('大类添加成功!')
}

//*子标签页的跳转
const activeFunc = computed(() => {
    if (route.path.endsWith('major')) {
        return 'majorManagement'
    } else if (route.path.endsWith('rule')) {
        return 'ruleManagement'
    } else if (route.path.endsWith('student')) {
        return 'studentManagement'
    } else if (route.path.endsWith('teacher')) {
        return 'teacherManagement'
    } else if (route.path.endsWith('reset')) {
        return 'resetPassword'
    } else return 'majorManagement'
})
const handleTabClick = (tab: TabsPaneContext) => {
    let path = ''
    switch (tab.paneName) {
        case 'majorManagement':
            path = currentBroadIdR.value
                ? `/college-admin/${currentBroadIdR.value}/major`
                : '/college-admin/major'
            break
        case 'ruleManagement':
            path = currentBroadIdR.value
                ? `/college-admin/${currentBroadIdR.value}/rule`
                : '/college-admin/rule'
            break
        case 'studentManagement':
            path = currentBroadIdR.value
                ? `/college-admin/${currentBroadIdR.value}/student`
                : '/college-admin/student'
            break
        case 'teacherManagement':
            path = currentBroadIdR.value
                ? `/college-admin/${currentBroadIdR.value}/teacher`
                : '/college-admin/teacher'
            break
        case 'resetPassword':
            path = currentBroadIdR.value
                ? `/college-admin/${currentBroadIdR.value}/reset`
                : '/college-admin/reset'
            break
        default:
            path = currentBroadIdR.value
                ? `/college-admin/${currentBroadIdR.value}/major`
                : '/college-admin/major'
            break
    }
    router.push(path)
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
