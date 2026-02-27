<template>
    <div>
        <el-form class="flex flex-col justify-center items-center" >
            <!-- 账号输入 -->
            <div class="flex flex-col pb-2">
                <div><label for="loginAccount">账号:</label></div>
                <div class="lg:w-[400px] md:w-[300px] sm:w-[100px] h-12 py-1">
                <el-input
                    type="text"
                    id="loginAccount"
                    class="h-full w-full rounded"
                    :class="{ 'form-input--error': errorsR.account }"
                    v-model.trim="userLoginDTOR.account"
                    placeholder="示例：2023211444"
                    @blur="checkAccountF"/>
                </div>
                <p class=" text-red-600 text-sm mt-0" v-if="errorsR.account">{{ errorsR.account }}</p>
            </div>

            <!-- 密码输入 -->
            <div class="flex flex-col pb-4">
                <div><label for="loginPassword">密码</label></div>
                <div class=" lg:w-[400px] md:w-[300px] sm:w-[100px] h-12 py-1 relative">
                    <el-input
                        :type="showPwdR ? 'text' : 'password'"
                        id="loginPassword"
                        class="h-full w-full rounded "
                        :class="{ 'form-input--error': errorsR.password }"
                        v-model="userLoginDTOR.password"
                        placeholder="8-16位，含大小写字母和数字"
                        @blur="checkPasswordF" />
                        <Icon class="absolute right-4 bottom-5 cursor-pointer"
                        @click="showPwdR = !showPwdR"
                        :icon="showPwdR ? 'mdi:eye-off' : 'mdi:eye'" />
                </div>
                <p class=" text-red-600 text-sm mt-0" v-if="errorsR.password">{{ errorsR.password }}</p>
            </div>

            <!-- 登录按钮 -->
            <el-button plain @click.stop="handleLoginF()">
                <span v-if="isLoadingR">登录中...</span>
                <span v-else>登录</span>
            </el-button>
        </el-form>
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

// 表单状态
const userLoginDTOR = ref<UserLoginDTO>({})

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
        Object.assign(userLoginDTOR.value,{})
        isLoadingR.value = false
    }
    //登录成功后直接跳转无需清空登录信息
}
</script>

