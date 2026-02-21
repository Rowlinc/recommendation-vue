<template>
    <div class="reset-password-container">
        <div class="reset-form">
            <el-form>
                <el-form-item label="用户账号:">
                    <el-input v-model="resetPasswordAccount" />
                    <span><el-button :disabled="!activBroadId" @click="handlePasswordReset">重置密码</el-button></span>
                </el-form-item>
            </el-form>
        </div>
        <ChangeConfirm
            title="重置密码"
            v-model="showResetPasswordDialog"
            :cancel_func="handleResetPasswordCancel"
            :confirm_func="handleResetPasswordConfirm"
            @keydown.enter.prevent>
            <el-card>
                <div>请核对身份确认重置密码</div>
                <el-row>
                    <el-col>姓名:{{ userMessage.name }}</el-col>
                    <el-col>用户名:{{ userMessage.account }}</el-col>
                    <el-col>身份:{{ userMessage.role === STUDENT ? '学生' : '导员' }}</el-col>
                </el-row>
            </el-card>
        </ChangeConfirm>
    </div>
</template>
<script setup lang="ts">
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { createElNotificationSuccess } from '@/components/message'
import { CollegeAdminService } from '@/services/CollegeAdminService'
import { STUDENT } from '@/services/Const'
import type { UserBasicMessageDTO } from '@/types'
import { ref, toRef } from 'vue'
import { useRoute } from 'vue-router'

const route=useRoute()
const activBroadId=toRef(()=>route.params.broadId as string)

const { mutateAsync: resetPassword } = CollegeAdminService.resetPassword()

const resetPasswordAccount = ref('')
const showResetPasswordDialog = ref(false)
const userMessage = ref<UserBasicMessageDTO>({})
const handlePasswordReset = async () => {
    userMessage.value = await CollegeAdminService.getUserMessage(resetPasswordAccount.value)
    showResetPasswordDialog.value = true
}
const handleResetPasswordCancel = () => {
    resetPasswordAccount.value = ''
    Object.assign(userMessage.value, {})
    showResetPasswordDialog.value = false
}
const handleResetPasswordConfirm = async () => {
    try {
        await resetPassword(resetPasswordAccount.value)
    } finally {
        resetPasswordAccount.value = ''
        Object.assign(userMessage.value, {})
        showResetPasswordDialog.value = false
    }
    createElNotificationSuccess('重置成功')
}
</script>
<style scoped>
.reset-password-container {
    padding-top: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.reset-form {
    width: 50%;
}
</style>
