<template>
    <div class="teacher-container">
        <el-button-group class="show-teacher-btn">
            <el-button
                size="small"
                type="danger"
                @click="showAllTeacher = false"
                :style="buttonType">
                大类导员
            </el-button>
            <el-button
                size="small"
                type="primary"
                @click="showAllTeacher = true"
                :style="buttonType_all">
                所有导员
            </el-button>
        </el-button-group>

        <!-- 大类导员 -->
        <el-row v-if="!showAllTeacher" :gutter="20">
            <el-col
                v-for="teacher in activeTeachersR"
                :key="teacher.id"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
                :xl="4">
                <el-card>
                    <template #header>
                        <div class="teacher-card-header">
                            <span>{{ teacher.name }}</span>
                            <el-button-group>
                                <el-button
                                    type="danger"
                                    size="small"
                                    @click="handleTeacherInBroadDelete(teacher.id || '')">
                                    删除
                                </el-button>
                                <el-button
                                    type="primary"
                                    size="small"
                                    @click="handleTeacherChange(teacher.id || '')">
                                    修改
                                </el-button>
                            </el-button-group>
                        </div>
                    </template>
                    <el-row>
                        <el-col>用户名:{{ teacher.account }}</el-col>
                        <el-col>电话:{{ teacher.phone }}</el-col>
                        <el-col>
                            管辖大类:
                            <span v-for="broadName in teacher.broadNames" :key="broadName">
                                |{{ broadName }}|
                            </span>
                        </el-col>
                    </el-row>
                </el-card>
                <ChangeConfirm
                    title="删除导员权限"
                    v-model="showDeleteTeacherInBroadDialog"
                    :cancel_func="handleDeleteTeacherInBroadCancel"
                    :confirm_func="handleDeleteTeacherInBroadConfirm"
                    @keydown.enter.prevent>
                    <div>确认删除该导员管辖当前大类的权限吗?</div>
                    <div>
                        注意:此操作仅会删除导员管辖当前大类的权限,若要删除导员请在"所有导员"中删除
                    </div>
                </ChangeConfirm>
            </el-col>
            <!-- 添加导员按钮 -->
            <el-button circle class="add-btn" :disabled="!activeBroadId" type="default" @click="handleTeacherAdd">
                <el-icon><Plus /></el-icon>
            </el-button>
            <ChangeConfirm
                title="添加导员"
                v-model="showAddTeacherDialog"
                :cancel_func="handleAddTeacherCancel"
                :confirm_func="handleAddTeacherConfirm"
                @keydown.enter.prevent>
                <el-form ref="addTeacherFormRef" :model="addTeacherForm" class="add-teacher-form">
                    <el-form-item prop="account" label="用户名:">
                        <el-input
                            v-model="addTeacherForm.newTeacher.account"
                            placeholder="请输入导员用户名"
                            clearable
                            @blur="checkAddTeacherAccountF" />
                        <p v-if="addTeacherErrorR.account">{{ addTeacherErrorR.account }}</p>
                    </el-form-item>
                    <el-form-item prop="name" label="姓名:">
                        <el-input
                            v-model="addTeacherForm.newTeacher.name"
                            placeholder="请输入导员姓名"
                            clearable
                            @blur="checkAddTeacherNameF" />
                        <p v-if="addTeacherErrorR.name">{{ addTeacherErrorR.name }}</p>
                    </el-form-item>
                    <el-form-item prop="phone" label="电话:">
                        <el-input
                            v-model="addTeacherForm.newTeacher.phone"
                            placeholder="请输入导员电话"
                            clearable
                            @blur="checkAddTeacherPhoneF" />
                        <p v-if="addTeacherErrorR.phone">{{ addTeacherErrorR.phone }}</p>
                    </el-form-item>
                </el-form>
            </ChangeConfirm>
        </el-row>

        <!-- 所有导员 -->
        <el-row v-else :gutter="20">
            <el-col
                v-for="teacher in allTeachers"
                :key="teacher.id"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
                :xl="4">
                <el-card>
                    <template #header>
                        <div class="teacher-card-header">
                            <span>{{ teacher.name }}</span>
                            <el-button-group>
                                <el-button
                                    type="danger"
                                    size="small"
                                    @click="handleTeacherDelete(teacher.id || '')">
                                    删除
                                </el-button>
                                <el-button
                                    type="primary"
                                    size="small"
                                    @click="handleTeacherChange(teacher.id || '')">
                                    修改
                                </el-button>
                            </el-button-group>
                        </div>
                    </template>
                    <el-row>
                        <el-col>用户名:{{ teacher.account }}</el-col>
                        <el-col>电话:{{ teacher.phone }}</el-col>
                        <el-col>
                            管辖大类:
                            <span v-for="broadName in teacher.broadNames" :key="broadName">
                                |{{ broadName }}|
                            </span>
                        </el-col>
                    </el-row>
                </el-card>
            </el-col>
            <ChangeConfirm
                title="删除导员"
                v-model="showDeleteTeacherDialog"
                :cancel_func="handleDeleteTeacherCancel"
                :confirm_func="handleDeleteTeacherConfirm"
                @keydown.enter.prevent>
                <div>确定删除该导员吗?</div>
                <div>注意:此操作会删除该导员信息并收回该导员所有管理权限,若收回导员所有权限将删除导员信息</div>
            </ChangeConfirm>
        </el-row>

        <ChangeConfirm
            title="修改导员信息"
            v-model="showChangeTeacherDialog"
            :cancel_func="handleChangeTeacherCancel"
            :confirm_func="handleChangeTeacherConfirm"
            @keydown.enter.prevent>
            <el-form
                ref="changeTeacherFormRef"
                :model="changeTeacherForm"
                class="change-teacher-form">
                <el-form-item prop="name" label="姓名:">
                    <el-input
                        v-model="changeTeacherForm.name"
                        clearable
                        @blur="checkChangeTeacherNameF" />
                    <p v-if="changeTeacherErrorR.name">{{ changeTeacherErrorR.name }}</p>
                </el-form-item>
                <el-form-item prop="account" label="用户名:">
                    <el-input
                        v-model="changeTeacherForm.account"
                        clearable
                        @blur="checkChangeTeacherAccountF" />
                    <p v-if="changeTeacherErrorR.account">{{ changeTeacherErrorR.account }}</p>
                </el-form-item>
                <el-form-item prop="phone" label="电话:">
                    <el-input
                        v-model="changeTeacherForm.phone"
                        clearable
                        @blur="checkChangeTeacherPhoneF" />
                    <p v-if="changeTeacherErrorR.phone">{{ changeTeacherErrorR.phone }}</p>
                </el-form-item>
            </el-form>
        </ChangeConfirm>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CollegeAdminService } from '@/services/CollegeAdminService'
import { Plus } from '@element-plus/icons-vue'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import {
    type ChangeTeacherDTO,
    type TeacherDTO,
    type AdminReq
} from '@/types'
import { useUserStore } from '@/stores/UserStore'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { validator } from '@/components/checkFormat/validator'

const userS = useUserStore().userS
const route = useRoute()

const { data: broadsAndTeachers, suspense: getBroadsAndTeachers } =
    CollegeAdminService.listBroadsAndTeachers(userS.value?.teaAdmCollegeId || '')
await getBroadsAndTeachers()
const { mutateAsync: addTeacherF } = CollegeAdminService.addTeacher()
const { mutateAsync: deleteTeacherPermissionF } = CollegeAdminService.deleteTeacherPermission()
const { mutateAsync: deleteTeacherF } = CollegeAdminService.deleteTeacher()
const { mutateAsync: changeTeacherMessageF } = CollegeAdminService.changeTeacherMessage()

//数据管理
const allTeachers=computed(()=>{
    if(!broadsAndTeachers.value)return []
    const map=new Map()
    broadsAndTeachers.value.forEach(broad=>{
        broad.teachers.forEach(item=>{
            if(!map.has(item.id)){
                map.set(item.id,item)
            }
        })
    })
    return Array.from(map.values())
})
const showAllTeacher = ref(false)
const activeBroadId = computed(() => {
    if (!route.params.broadId) return ''
    return route.params.broadId as string
})

const activeTeachersR = computed(() => {
    if (!activeBroadId.value) return []
    return (
        broadsAndTeachers.value?.find((item) => item.broad?.id === activeBroadId.value)?.teachers ||
        []
    )
})
const buttonType = computed(() => {
    if (showAllTeacher.value) return { opacity: 0.5 }
    else return { opacity: 1 }
})
const buttonType_all = computed(() => {
    if (showAllTeacher.value) return { opacity: 1 }
    else return { opacity: 0.5 }
})
watch(activeBroadId, () => {
    showAllTeacher.value = false
})

//*添加导员
const showAddTeacherDialog = ref(false)
const addTeacherFormRef = ref()
const addTeacherForm = ref<{newTeacher:AdminReq,broadId:string}>({newTeacher:{},broadId:''})
const handleTeacherAdd = () => {
    if (!activeBroadId.value) return
    addTeacherForm.value.broadId = activeBroadId.value
    addTeacherForm.value.newTeacher.teaAdmCollegeId = userS.value?.teaAdmCollegeId
    showAddTeacherDialog.value = true
}
const resetAddTeacherForm = () => {
    addTeacherFormRef.value.resetFields()
    Object.assign(addTeacherForm.value, {})
}
const handleAddTeacherCancel = () => {
    resetAddTeacherForm()
    showAddTeacherDialog.value = false
}
const addTeacherErrorR = ref<{
    account?: string
    name?: string
    phone?: string
}>({})
const checkAddTeacherAccountF = () => {
    const result = validator.checkAccount(addTeacherForm.value.newTeacher.account)
    if (result.value.is_pass) delete addTeacherErrorR.value?.account
    else addTeacherErrorR.value.account = result.value.error_message
}
const checkAddTeacherNameF = () => {
    const result = validator.checkName(addTeacherForm.value.newTeacher.name, 15)
    if (result.value.is_pass) delete addTeacherErrorR.value?.name
    else addTeacherErrorR.value.name = result.value.error_message
}
const checkAddTeacherPhoneF = () => {
    const result = validator.checkPhone(addTeacherForm.value.newTeacher.phone)
    if (result.value.is_pass) delete addTeacherErrorR.value?.phone
    else addTeacherErrorR.value.phone = result.value.error_message
}
const handleAddTeacherConfirm = async () => {
    if (!activeBroadId.value) {
        createMessageDialog('导员只能在大类中添加!')
        resetAddTeacherForm()
        showAddTeacherDialog.value = false
        return
    }
    if (activeTeachersR.value.find((item) => item.account === addTeacherForm.value.newTeacher.account)) {
        createMessageDialog('该导员已具有权限,请勿重复添加权限')
        return
    }
    checkAddTeacherAccountF()
    checkAddTeacherNameF()
    checkAddTeacherPhoneF()
    if (Object.keys(addTeacherErrorR.value).length > 0) {
        return
    }
    try {
        await addTeacherF(addTeacherForm.value)
    } finally {
        resetAddTeacherForm()
        showAddTeacherDialog.value = false
    }
    createElNotificationSuccess('添加成功')
}

//*删除导员管理某个大类的权限
const showDeleteTeacherInBroadDialog = ref(false)
const deleteTeacherInBroadForm = ref<{teacherId:string,broadId:string}>({teacherId:'',broadId:''})
const handleTeacherInBroadDelete = (teacherId: string) => {
    deleteTeacherInBroadForm.value.broadId = activeBroadId.value
    deleteTeacherInBroadForm.value.teacherId = teacherId
    showDeleteTeacherInBroadDialog.value = true
}
const handleDeleteTeacherInBroadCancel = () => {
    Object.assign(deleteTeacherInBroadForm.value, {})
    showDeleteTeacherInBroadDialog.value = false
}
const handleDeleteTeacherInBroadConfirm = async () => {
    if (!(deleteTeacherInBroadForm.value.broadId && deleteTeacherInBroadForm.value.teacherId)) {
        createMessageDialog('缺少数据,请重试!')
        Object.assign(deleteTeacherInBroadForm.value, {})
        showDeleteTeacherInBroadDialog.value = false
    }
    try {
        await deleteTeacherPermissionF(deleteTeacherInBroadForm.value)
    } finally {
        Object.assign(deleteTeacherInBroadForm.value, {})
        showDeleteTeacherInBroadDialog.value = false
    }
    createElNotificationSuccess('成功删除导员权限!')
}

//*删除导员
const showDeleteTeacherDialog = ref(false)
const deleteTeacherId = ref('')
const handleTeacherDelete = (teacherId: string) => {
    deleteTeacherId.value = teacherId
    showDeleteTeacherDialog.value = true
}
const handleDeleteTeacherCancel = () => {
    deleteTeacherId.value = ''
    showDeleteTeacherDialog.value = false
}
const handleDeleteTeacherConfirm = async () => {
    if (!deleteTeacherId.value) {
        deleteTeacherId.value = ''
        showDeleteTeacherDialog.value = false
    }
    try {
        await deleteTeacherF(deleteTeacherId.value)
    } finally {
        deleteTeacherId.value = ''
        showDeleteTeacherDialog.value = false
    }
    createElNotificationSuccess('删除成功')
}

//*修改导员信息
const showChangeTeacherDialog = ref(false)
const activeTeacherR = ref<TeacherDTO>({})
const changeTeacherFormRef = ref()
const changeTeacherForm = ref<ChangeTeacherDTO>({})
const handleTeacherChange = (teacherId: string) => {
    if (!allTeachers.value) return
    activeTeacherR.value = allTeachers.value.find((item) => item.id === teacherId) || {}
    Object.assign(changeTeacherForm.value, {
        id: activeTeacherR.value.id,
        account: activeTeacherR.value.account,
        name: activeTeacherR.value.name,
        phone: activeTeacherR.value.phone
    })
    showChangeTeacherDialog.value = true
}
const resetChangeTeacherForm = () => {
    changeTeacherFormRef.value.resetFields()
    Object.assign(activeTeacherR.value, {})
    Object.assign(changeTeacherForm.value, {})
}
const handleChangeTeacherCancel = () => {
    resetChangeTeacherForm()
    showChangeTeacherDialog.value = false
}
const changeTeacherErrorR = ref<{
    account?: string
    name?: string
    phone?: string
}>({})
const checkChangeTeacherAccountF = () => {
    const result = validator.checkAccount(changeTeacherForm.value.account)
    if (result.value.is_pass) delete changeTeacherErrorR.value?.account
    else changeTeacherErrorR.value.account = result.value.error_message
}
const checkChangeTeacherNameF = () => {
    const result = validator.checkName(changeTeacherForm.value.name, 15)
    if (result.value.is_pass) delete changeTeacherErrorR.value?.name
    else changeTeacherErrorR.value.name = result.value.error_message
}
const checkChangeTeacherPhoneF = () => {
    const result = validator.checkPhone(changeTeacherForm.value.phone)
    if (result.value.is_pass) delete changeTeacherErrorR.value?.phone
    else changeTeacherErrorR.value.phone = result.value.error_message
}
const handleChangeTeacherConfirm = async () => {
    if (!changeTeacherForm.value.id) {
        createMessageDialog('请选择要修改的导员!')
        resetChangeTeacherForm()
        showChangeTeacherDialog.value = false
        return
    }
    checkChangeTeacherAccountF()
    checkChangeTeacherNameF()
    checkChangeTeacherPhoneF()
    if (Object.keys(changeTeacherErrorR.value).length > 0) {
        return
    }
    try {
        await changeTeacherMessageF(changeTeacherForm.value)
    } finally {
        resetChangeTeacherForm()
        showChangeTeacherDialog.value = false
    }
    createElNotificationSuccess('修改成功!')
}
</script>

<style scoped>
.teacher-container {
    margin-top: 20px;
    position: relative;
    min-height: 300px;
}

.show-teacher-btn {
    position: fixed;
    top: 110px;
    right: 60px;
    z-index: 1001;
}

.teacher-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.add-btn {
    position: fixed;
    bottom: 60px;
    right: 60px;
    width: 60px;
    height: 60px;
    font-size: 24px;
    z-index: 1001;
    box-shadow: var(--add-btn-shadow);
}

.add-teacher-form p {
    color: red;
}

.change-teacher-form p {
    color: red;
}
</style>
