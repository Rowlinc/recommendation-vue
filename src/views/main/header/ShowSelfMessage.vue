<template>
    <div class="message-container">
        <el-card class="message-card">
            <template #header>
                <span>用户信息</span>
            </template>
            <el-row>
                <el-col :span="24">姓名: {{ userS?.name }}</el-col>
                <el-col :span="24">用户名: {{ userS?.account }}</el-col>
                <el-col :span="24">用户身份: {{ userS?.role }}</el-col>
                <el-col :span="24">电话号码: {{ userS?.phone }}</el-col>
            </el-row>
        </el-card>
    </div>
</template>
<script setup lang="ts">
import { useUserStore } from '@/stores/UserStore'
const userS=useUserStore().userS
</script>
<style scoped>
.message-container{
    display: flex;
    align-items: center;
    justify-content: center;
    height: 80vh;
}
.message-card{
    width: 33vw;
    min-width: 400px; /* 最小宽度，避免在小屏幕上太小 */
    max-width: 500px;
}
</style>
