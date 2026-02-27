<template>
    <div class="min-h-screen min-w-full flex items-center justify-center bg-gray-300">
        <div class="min-w-[50vw] min-h-[50vh] h-auto w-auto rounded flex-column items-center justify-center bg-gray-50">
                <!-- 标题区域 -->
                <div class="flex-col items-center justify-center py-10">
                    <div class="flex justify-center text-4xl md:text-2xl sm:text-xl font-black">
                        {{ isLoginR ? '用户登录' : '学生注册' }}
                    </div>
                    <div class="flex justify-center text-base md:text-sm sm:text-xs font-light">
                        {{
                            isLoginR
                                ? '请输入账号密码登录系统'
                                : '仅学生可注册，其他角色需管理员添加'
                        }}
                    </div>
                </div>

                <!-- 表单区域 -->
                <div class=" max-w-4/5 px-2 flex justify-center items-center">
                    <LoginForm v-if="isLoginR" />
                    <RegisterForm v-else />
                </div>

                <!-- 切换链接 -->
                <div class=" flex justify-center pt-5 pb-10">
                    <span>
                        {{ isLoginR ? '还没有账号？' : '已有账号？' }}
                    </span>
                    <button class=" text-blue-600 bg-transparent border-none underline cursor-pointer" @click="isLoginR = !isLoginR">
                        {{ isLoginR ? '立即注册' : '去登录' }}
                    </button>
                </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LoginForm from '@/views/login/LoginForm.vue'
import RegisterForm from '@/views/login/RegisterForm.vue'

const isLoginR = ref(true)
</script>

