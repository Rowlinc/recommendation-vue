<template>
    <div class=" h-[90vh] bg-primary-bgc dark:bg-dark-bgc flex flex-col justify-center items-center">
        <el-card>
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
