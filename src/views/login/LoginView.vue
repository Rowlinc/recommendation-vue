<template>
    <div class="auth-page">
        <div class="auth-card">
            <!-- 标题区域 -->
            <div class="title-section">
                <h1 class="main-title">{{ isLoginR ? '用户登录' : '学生注册' }}</h1>
                <p class="sub-title">
                    {{ isLoginR ? '请输入账号密码登录系统' : '仅学生可注册，其他角色需管理员添加' }}
                </p>
            </div>

            <!-- 表单区域 -->
            <div class="form-section">
                <LoginForm v-if="isLoginR" />
                <RegisterForm v-else />
            </div>

            <!-- 切换链接 -->
            <div class="switch-section">
                <span class="switch-text">
                    {{ isLoginR ? '还没有账号？' : '已有账号？' }}
                </span>
                <button class="switch-button" @click="isLoginR = !isLoginR">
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

<style scoped>
.auth-page {
    width: 100vw;
    min-height: 100vh;

    background-color: #a6a8aa;
    display: flex;
    align-items: center;
    justify-content: center;
    /* padding: 20px; */
}

.auth-card {
    width: 50vw;
    background-color: white;
    border-radius: 12px;
    border-color: black;
    padding: 32px;
}

.title-section {
    text-align: center;
    margin-bottom: 24px;
}

.main-title {
    font-size: 24px;
    font-weight: 600;
    color: #1f2a39;
    margin-bottom: 8px;
}

.sub-title {
    font-size: 14px;
    color: #6b7280;
}

.form-section {
    margin-bottom: 24px;
}

.switch-section {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 14px;
    color: #6b7280;
}

.switch-button {
    color: #3b82f6;
    background: transparent;
    border: none;
    padding: 0;
    font-size: 14px;
    cursor: pointer;
    text-decoration: underline;
}

.switch-button:hover {
    color: #2563eb;
}
</style>
