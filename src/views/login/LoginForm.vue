<template>
    <div class="login-form-container">
        <form class="login-form" @submit.prevent="handleLoginF()">
            <!-- 账号输入 -->
            <div class="form-group">
                <label class="form-label" for="loginAccount">账号</label>
                <input
                    type="text"
                    id="loginAccount"
                    class="form-input"
                    :class="{ 'form-input--error': errorsR.account }"
                    v-model.trim="userLoginDTOR.account"
                    placeholder="示例：2023211444"
                    maxlength="20"
                    @blur="checkAccountF" />
                <p class="error-text" v-if="errorsR.account">{{ errorsR.account }}</p>
            </div>

            <!-- 密码输入 -->
            <div class="form-group">
                <label class="form-label" for="loginPassword">密码</label>
                <div class="password-container">
                    <input
                        :type="showPwdR ? 'text' : 'password'"
                        id="loginPassword"
                        class="form-input"
                        :class="{ 'form-input--error': errorsR.password }"
                        v-model="userLoginDTOR.password"
                        placeholder="8-16位，含大小写字母和数字"
                        @blur="checkPasswordF" />
                    <div class="password-icon" @click="showPwdR = !showPwdR">
                        <Icon :icon="showPwdR ? 'mdi:eye-off' : 'mdi:eye'" />
                    </div>
                </div>
                <p class="error-text" v-if="errorsR.password">{{ errorsR.password }}</p>
            </div>

            <!-- 登录按钮 -->
            <button type="submit" class="submit-btn" :disabled="Object.keys(errorsR).length > 0">
                <span v-if="isLoadingR">登录中...</span>
                <span v-else>登录</span>
            </button>
        </form>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { UserLoginDTO } from '@/types/index.ts'
import { CommonService } from '@/services/CommonService'
import { Icon } from '@iconify/vue'

interface ERRORUserLoginDTO {
    account?: string
    password?: string
}

const initUserLoginDTO=()=>({
    account: '',
    password: ''
})

// 表单状态
const userLoginDTOR = ref<UserLoginDTO>({})
userLoginDTOR.value=initUserLoginDTO()

const errorsR = ref<ERRORUserLoginDTO>({})
const showPwdR = ref(false)
const isLoadingR = ref(false)

// 账号验证方法
const checkAccountF = () => {
    if (!userLoginDTOR.value.account) errorsR.value.account = '账号不能为空'
    else delete errorsR.value.account
}

// 密码验证方法
const checkPasswordF = () => {
    if (!userLoginDTOR.value.password) errorsR.value.password = '密码不能为空'
    else delete errorsR.value.password
}

// 登录处理
const handleLoginF = async () => {
    checkAccountF()
    checkPasswordF()
    if (Object.keys(errorsR.value).length > 0) return
    isLoadingR.value = true
    try {
        await CommonService.loginService(userLoginDTOR.value)
    } finally {
        userLoginDTOR.value=initUserLoginDTO()
        isLoadingR.value = false
    }
    //登录成功后直接跳转无需清空登录信息
}
</script>

<style scoped>
.login-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
}

.form-group {
    width: 50%;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.form-label {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
}

.form-input {
    width: 100%;
    height: 44px;
    padding: 0 14px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 14px;
    transition: all 0.2s ease;
}

.form-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input--error {
    border-color: #ef4444 !important;
}

.password-container {
    position: relative;
}

.password-icon {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #6b7280;
    cursor: pointer;
    font-size: 16px;
}

.password-icon:hover {
    color: #3b82f6;
}

.error-text {
    font-size: 12px;
    color: #ef4444;
    margin-top: -4px;
}

.submit-btn {
    width: 50%;
    height: 44px;
    background-color: #3b82f6;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 8px;
}

.submit-btn:hover {
    background-color: #2563eb;
}

.submit-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}
</style>
