<template>
    <div class="center-container">
        <el-card class="password-card">
            <template #header>
                <div class="card-header">
                    <span>修改密码</span>
                </div>
            </template>

            <el-row>
                <el-col :span="24" style="margin-bottom: 10px">
                    <el-input
                        type="text"
                        v-model="pwdMR.p1"
                        placeholder="请输入新密码,要求8-16位,含大小写字母和数字,无其他字符"
                        :prefix-icon="Lock"
                        style="margin-bottom: 10px" />
                    <el-input
                        type="text"
                        v-model="pwdMR.p2"
                        placeholder="请再次输入密码,要求8-16位,含大小写字母和数字,无其他字符"
                        :prefix-icon="Lock" />
                </el-col>
                <el-col>
                    <el-button
                        type="success"
                        @click="handlePasswordUpdate"
                        :disabled="!pwdMR.p2 || !pwdMR.p1 || pwdMR.p1 != pwdMR.p2">
                        提交
                    </el-button>
                </el-col>
            </el-row>
        </el-card>
        <ChangeConfirm
            title="重置密码"
            v-model="showUpdatePasswordDialog"
            :cancel_func="handleUpdatePasswordCancel"
            :confirm_func="handleUpdatePasswordConfirm"
            @keydown.enter.prevent>
            {{ `您的新密码为: ${pwdMR.p1} ,请确认提交` }}
        </ChangeConfirm>
    </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { Lock } from '@element-plus/icons-vue'
import { CommonService } from '@/services/CommonService'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { validator } from '@/components/checkFormat/validator'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'

const pwdMR = ref({ p1: '', p2: '' })
const showUpdatePasswordDialog = ref(false)
const handlePasswordUpdate = () => {
    const result = validator.checkPassword(pwdMR.value.p1)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message!)
        Object.assign(pwdMR.value, {})
        return
    }
    showUpdatePasswordDialog.value = true
}
const handleUpdatePasswordCancel = () => {
    Object.assign(pwdMR.value, {})
    showUpdatePasswordDialog.value = false
}
const handleUpdatePasswordConfirm = async () => {
    try {
        await CommonService.updateSelfPasswordService(pwdMR.value.p1)
    } finally {
        Object.assign(pwdMR.value, {})
        showUpdatePasswordDialog.value = false
    }
    createElNotificationSuccess('密码更新成功')
}
</script>

<style scoped>
.center-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 80vh; /*确保容器至少和视口一样高*/
}

.password-card {
    width: 33vw;
    min-width: 400px; /* 最小宽度，避免在小屏幕上太小 */
    max-width: 500px;
}

.card-header {
    text-align: center;
    font-size: 18px;
    font-weight: bold;
    color: #409eff;
}
</style>
