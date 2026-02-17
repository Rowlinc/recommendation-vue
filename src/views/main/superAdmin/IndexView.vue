<template>
    <el-container class="layout-container">
        <!-- 侧边栏 -->
        <el-aside class="sidebar">
            <!-- 无学院数据时的提示 -->
            <div v-if="!colAndAdmin?.length" class="no-college-tip">暂无学院数据</div>
            <el-menu v-else :default-active="currentCollegeIdR" @select="handleMenuSelect">
                <el-menu-item
                    v-for="college in colAndAdmin"
                    :key="college.college?.id"
                    :index="college.college?.id"
                    class="sidebar-menu-item">
                    <span>{{ college.college?.name }}</span>
                    <el-dropdown trigger="click" @command="handleCollegeChange">
                        <el-icon class="setting-icon"><Setting /></el-icon>
                        <template #dropdown>
                            <el-dropdown-item
                                :command="{ action: 'delete', collegeId: college.college?.id }">
                                删除
                            </el-dropdown-item>
                            <el-dropdown-item
                                :command="{ action: 'change', collegeId: college.college?.id }">
                                修改
                            </el-dropdown-item>
                        </template>
                    </el-dropdown>
                </el-menu-item>
            </el-menu>
            <!-- 删除学院 -->
            <ChangeConfirm
                v-model="showDeleteCollegeDialog"
                title="确定删除该学院?"
                :cancel_func="handleDeleteCollegeCancel"
                :confirm_func="handleDeleteCollegeConfirm"
                @keydown.enter.prevent />
            <!-- 修改学院名字 -->
            <ChangeConfirm
                title="修改学院"
                v-model="showChangeCollegeDialog"
                :cancel_func="handleChangeCollegeCancel"
                :confirm_func="handleChangeCollegeSubmit"
                @keydown.enter.prevent>
                <el-form :model="changeCollegeForm" label-width="100px" class="add-college-form">
                    <!-- prop用来绑定表单item属性和验证规则,比如el-form绑定的表单叫form1,item绑定的prop是name,那么这个item就会绑定form1.name -->
                    <el-form-item label="学院名称:" prop="name">
                        <el-input
                            v-model="changeCollegeForm.name"
                            placeholder="请输入新的学院名称"
                            clearable />
                    </el-form-item>
                </el-form>
            </ChangeConfirm>

            <!-- 添加学院按钮 - 侧边栏底部 -->
            <div class="sidebar-footer">
                <el-button class="add-college-btn" @click="showAddCollegeDialog = true">
                    添加学院
                </el-button>
            </div>
            <!-- 添加学院 -->
            <ChangeConfirm
                title="添加学院"
                v-model="showAddCollegeDialog"
                :cancel_func="handleAddCollegeCancel"
                :confirm_func="handleAddCollegeConfirm"
                @keydown.enter.prevent>
                <!-- 注意:model是elemplus属性不是v-model -->
                <el-form :model="addCollegeForm" class="add-college-form">
                    <el-form-item label="学院名称:" prop="name">
                        <el-input
                            v-model="addCollegeForm.name"
                            placeholder="请输入学院名称"
                            clearable />
                    </el-form-item>
                </el-form>
            </ChangeConfirm>
        </el-aside>

        <el-main class="main-content">
            <div v-if="!colAndAdmin">
                <el-empty description="暂无学院数据,请先添加学院"></el-empty>
            </div>
            <div v-else>
                <div v-if="!currentCollegeAndAdmin?.collegeAdmins?.length">
                    <el-empty description="该学院暂无管理员"></el-empty>
                </div>
                <div v-else>
                    <h3>{{ currentCollegeAndAdmin?.college?.name }}的管理员</h3>
                    <el-row :gutter="20">
                        <el-col
                            v-for="admin in currentCollegeAndAdmin.collegeAdmins"
                            :key="admin.account"
                            :xs="24"
                            :sm="12"
                            :md="8"
                            :lg="6">
                            <el-card class="cards-main">
                                <template #header>
                                    <span>{{ admin.name }}</span>
                                </template>
                                <el-row>
                                    <!-- <el-col :span="24">姓名: {{ admin.name }}</el-col> -->
                                    <el-col :span="24">账号: {{ admin.account }}</el-col>
                                    <el-col :span="24">电话: {{ admin.phone }}</el-col>
                                </el-row>
                                <template #footer>
                                    <el-button
                                        @click="changeCurrentDeleteAdminId(admin.id || '')"
                                        type="danger">
                                        删除
                                    </el-button>
                                    <el-button
                                        @click="changeCurrentResetPasswordAdminId(admin.id || '')"
                                        type="primary">
                                        重置密码
                                    </el-button>
                                </template>
                            </el-card>
                        </el-col>
                    </el-row>
                </div>
            </div>
            <ChangeConfirm
                title="确定删除该管理员?"
                v-model="showDeleteAdminDialog"
                :cancel_func="handleDeleteAdminCancel"
                :confirm_func="handleDeleteAdminConfirm"
                @keydown.enter.prevent />
            <ChangeConfirm
                title="确定重置管理员密码?"
                v-model="showResetPasswordDialog"
                :cancel_func="handleResetPasswordCancel"
                :confirm_func="handleResetPasswordConfirm"
                @keydown.enter.prevent />

            <!-- 添加管理员 -->
            <el-button
                class="add-button"
                size="50px"
                circle
                :icon="Plus"
                plain
                @click="handleAdminAdd" />
            <ChangeConfirm
                v-model="showAddAdminDialog"
                title="添加管理员"
                :cancel_func="handleAddAdminCancel"
                :confirm_func="handleAddAdminConfirm"
                @keydown.enter.prevent>
                <el-form ref="addAdminFormRef" :model="addAdminForm" class="add-admin-form">
                    <el-form-item label="姓名:" prop="name">
                        <el-input
                            v-model="addAdminForm.name"
                            placeholder="请输入管理员姓名"
                            clearable
                            @blur="checkNameF" />
                        <p v-if="addAdminErrorR.name">{{ addAdminErrorR.name }}</p>
                    </el-form-item>
                    <el-form-item label="用户名:" prop="account">
                        <el-input
                            v-model="addAdminForm.account"
                            placeholder="请输入管理员用户名"
                            clearable
                            @blur="checkAccountF" />
                        <p v-if="addAdminErrorR.account">{{ addAdminErrorR.account }}</p>
                    </el-form-item>
                    <el-form-item label="密码:" prop="password">
                        <el-input
                            v-model="addAdminForm.password"
                            placeholder="请输入管理员密码"
                            clearable
                            @blur="checkPasswordF" />
                        <p v-if="addAdminErrorR.password">{{ addAdminErrorR.password }}</p>
                    </el-form-item>
                    <el-form-item label="电话号码:" prop="phone">
                        <el-input
                            v-model="addAdminForm.phone"
                            placeholder="请输入管理员电话号码"
                            clearable
                            @blur="checkPhoneF" />
                        <p v-if="addAdminErrorR.phone">{{ addAdminErrorR.phone }}</p>
                    </el-form-item>
                </el-form>
            </ChangeConfirm>
        </el-main>
    </el-container>
</template>

<script setup lang="ts">
import { SuperAdminService } from '@/services/SuperAdminService'
import { Plus, Setting } from '@element-plus/icons-vue'
import type { InsertCollegeAdminDTO, InsertCollegeDTO, CollegeForShowDTO } from '@/types'
import { ref, computed } from 'vue'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { validator } from '@/components/checkFormat/validator'

const { data: colAndAdmin, suspense } = SuperAdminService.getAllCollegesAndAdminsService()
//实际获取数据
await suspense()
const { mutateAsync: insertAdminF } = SuperAdminService.insertAdmin()
const { mutateAsync: deleteAdminF } = SuperAdminService.deleteAdmin()
const { mutateAsync: resetAdminPasswordF } = SuperAdminService.resetAdminPassword()
const { mutateAsync: insertCollegeF } = SuperAdminService.insertCollege()
const { mutateAsync: deleteCollegeF } = SuperAdminService.deleteCollege()
const { mutateAsync: changeCollegeF } = SuperAdminService.changeCollege()

//当前选中的学院id,初始为第一个学院
const currentCollegeIdR = ref(colAndAdmin.value![0]?.college?.id || '')
const handleMenuSelect = (index: string) => {
    if (!index) return
    currentCollegeIdR.value = index
}
//根据选中的学院id动态调整显示的管理员
const currentCollegeAndAdmin = computed(() => {
    return colAndAdmin.value?.find((item) => item.college?.id === currentCollegeIdR.value) || {}
})

//*确定当前要进行的操作
const deleteCollegeId = ref('')
const changeCollegeForm = ref<CollegeForShowDTO>({})
const handleCollegeChange = (command: { action: string; collegeId: string }) => {
    switch (command.action) {
        case 'delete':
            showDeleteCollegeDialog.value = true
            deleteCollegeId.value = command.collegeId
            break
        case 'change':
            showChangeCollegeDialog.value = true
            changeCollegeForm.value.id = command.collegeId
            break
    }
}
//*删除学院相关
const showDeleteCollegeDialog = ref(false)
const handleDeleteCollegeCancel = () => {
    showDeleteCollegeDialog.value = false
    deleteCollegeId.value = ''
}
const handleDeleteCollegeConfirm = async () => {
    if (!deleteCollegeId.value) return
    try {
        await deleteCollegeF(deleteCollegeId.value)
    } finally {
        showDeleteCollegeDialog.value = false
        deleteCollegeId.value = ''
    }
    createElNotificationSuccess('删除成功')
}
//*修改学院名字
const showChangeCollegeDialog = ref(false)
const resetChangeCollegeForm = () => {
    Object.assign(changeCollegeForm, {
        id: '',
        name: ''
    })
}
const handleChangeCollegeCancel = () => {
    showChangeCollegeDialog.value = false
    resetChangeCollegeForm()
}
const handleChangeCollegeSubmit = async () => {
    if (!changeCollegeForm.value.id) {
        createMessageDialog('需要先选中要修改的学院!')
        return
    } else if (!changeCollegeForm.value.name) {
        createMessageDialog('学院名不能为空!')
        return
    } else if (!validator.checkName(changeCollegeForm.value.name, 20)) {
        createMessageDialog('学院名不能超过20个字符!')
        return
    }
    try {
        await changeCollegeF(changeCollegeForm.value)
    } finally {
        showChangeCollegeDialog.value = false
        resetChangeCollegeForm()
    }
    createElNotificationSuccess('学院修改成功')
}

//*添加学院
const showAddCollegeDialog = ref(false)
const addCollegeForm = ref<InsertCollegeDTO>({})
// 重置学院表单
const resetAddCollegeForm = () => {
    Object.assign(addCollegeForm, {
        name: ''
    })
}
const handleAddCollegeCancel = () => {
    showAddCollegeDialog.value = false
    resetAddCollegeForm()
}
const handleAddCollegeConfirm = async () => {
    if (!addCollegeForm.value.name) {
        createMessageDialog('学院名字不能为空!')
        return
    } else if (!validator.checkName(addCollegeForm.value.name, 20)) {
        createMessageDialog('学院名长度不能超过20字符!')
        return
    }
    try {
        await insertCollegeF(addCollegeForm.value)
    } finally {
        showAddCollegeDialog.value = false
        resetAddCollegeForm()
    }
    createElNotificationSuccess('添加成功')
}

//*删除管理员
const showDeleteAdminDialog = ref(false)
const deleteAdminId = ref('')
const changeCurrentDeleteAdminId = (adminId: string) => {
    if (!adminId) return
    showDeleteAdminDialog.value = true
    deleteAdminId.value = adminId
}
const handleDeleteAdminCancel = () => {
    showDeleteAdminDialog.value = false
    deleteAdminId.value = ''
}
const handleDeleteAdminConfirm = async () => {
    try {
        await deleteAdminF(deleteAdminId.value)
    } finally {
        showDeleteAdminDialog.value = false
        deleteAdminId.value = ''
    }
    createElNotificationSuccess('删除成功')
}

//*重置管理员密码
const showResetPasswordDialog = ref(false)
const resetPasswordAdminId = ref('')
const changeCurrentResetPasswordAdminId = (adminId: string) => {
    if (!adminId) return
    showResetPasswordDialog.value = true
    resetPasswordAdminId.value = adminId
}
const handleResetPasswordCancel = () => {
    showResetPasswordDialog.value = false
    resetPasswordAdminId.value = ''
}
const handleResetPasswordConfirm = async () => {
    try {
        await resetAdminPasswordF(resetPasswordAdminId.value)
    } finally {
        showResetPasswordDialog.value = false
        resetPasswordAdminId.value = ''
    }
    createElNotificationSuccess('重置成功')
}

//添加管理员相关
const addAdminErrorR = ref<{
    name?: string
    account?: string
    password?: string
    phone?: string
}>({})
const showAddAdminDialog = ref(false)
const addAdminFormRef = ref()
const addAdminForm = ref<InsertCollegeAdminDTO>({})
const checkNameF = () => {
    const result = validator.checkName(addAdminForm.value.name, 15)
    if (result.value.is_pass) delete addAdminErrorR.value.name
    else addAdminErrorR.value.name = result.value.error_message
}
const checkAccountF = () => {
    const result = validator.checkAccount(addAdminForm.value.account)
    if (result.value.is_pass) delete addAdminErrorR.value.account
    else addAdminErrorR.value.account = result.value.error_message
}
const checkPasswordF = () => {
    const result = validator.checkPassword(addAdminForm.value.password)
    if (result.value.is_pass) delete addAdminErrorR.value.password
    else addAdminErrorR.value.password = result.value.error_message
}
const checkPhoneF = () => {
    const result = validator.checkPhone(addAdminForm.value.phone)
    if (result.value.is_pass) delete addAdminErrorR.value.phone
    else addAdminErrorR.value.phone = result.value.error_message
}
const handleAdminAdd = () => {
    if (!currentCollegeIdR.value) return
    showAddAdminDialog.value = true
}
const resetAddAdminForm = () => {
    //elemplus提供的清空表单方法
    addAdminFormRef.value.resetFields()
    // 重置变量值
    Object.assign(addAdminForm, {})
}
const handleAddAdminCancel = () => {
    showAddAdminDialog.value = false
    resetAddAdminForm()
}
const handleAddAdminConfirm = async () => {
    addAdminForm.value.teaAdmCollegeId = currentCollegeIdR.value
    if (!addAdminForm.value.teaAdmCollegeId) {
        createMessageDialog('管理员需要在学院中添加!')
        return
    }
    checkNameF()
    checkAccountF()
    checkPasswordF()
    checkPhoneF()
    if (Object.keys(addAdminErrorR.value).length > 0) {
        return
    }
    try {
        await insertAdminF(addAdminForm.value)
    } finally {
        showAddAdminDialog.value = false
        resetAddAdminForm()
    }
    createElNotificationSuccess('添加成功')
}
</script>

<style scoped>
.layout-container {
    height: 90vh;
}
/*侧边栏样式*/
.sidebar {
    padding-top: 5vh;
    width: calc(var(--left-nav-width)+5px);
    background-color: var(--main-theme-color);
}

.no-college-tip {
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
    color: white;
}
.sidebar-menu-item.is-active .setting-icon {
    color: white !important;
}

.sidebar-footer {
    padding: 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    margin: auto;
}

.add-college-btn {
    width: 100%;
}

.main-content {
    padding: 40px;
    background: #f9fafb;
}

h3 {
    margin-bottom: 30px;
}

.cards-main {
    min-width: 280px;
    border-radius: 5px;
    margin-bottom: 10px;
}

/* 添加按钮样式 */
.add-button {
    position: fixed; /*固定位置不随浏览器滚动*/
    right: 60px;
    bottom: 60px;
    width: 60px;
    height: 60px;
    font-size: 24px;
    box-shadow: var(--add-btn-shadow);
    z-index: 1001; /*所处的层级,层级数越大,在越高层*/
}

.add-admin-form p {
    color: red;
}
</style>
