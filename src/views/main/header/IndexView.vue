<template>
    <el-row class=" bg-primary-asidebgc dark:bg-dark-asidebgc  h-nav flex justify-between items-center px-4">
        <el-col :span="3" @click="backToMainPage">
            <el-icon class=" text-primary-tc dark:text-dark-tc text-4xl font-black cursor-pointer"><House /></el-icon>
        </el-col>
        <el-col :span="18"></el-col>
        <!-- 工具栏 -->
        <el-col :span="3">
            <div>
                <el-dropdown trigger="click" @command="toUtils">
                    <span class="text-primary-tc dark:text-dark-tc text-2xl font-bold border-none bg-none cursor-pointer"
                    style="outline: none;">个人中心</span>
                    <template #dropdown>
                        <el-dropdown-menu >
                            <el-dropdown-item command="showSelfMessage">个人信息</el-dropdown-item>
                            <el-dropdown-item
                                v-if="role !== consty.ADMIN"
                                command="updateSelfPasssword">
                                修改密码
                            </el-dropdown-item>
                            <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
        </el-col>
    </el-row>
</template>

<script lang="ts" setup>
import router from '@/router'
import { CommonService } from '@/services/CommonService'
import * as consty from '@/services/Const'
import { useUserStore } from '@/stores/UserStore'
import { House } from '@element-plus/icons-vue'
import { QueryClient, useQueryClient } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'

const role = CommonService.getRole()
const route=useRoute()
const userStore=useUserStore()
const queryClient=useQueryClient()

const backToMainPage = () => {
    if (role === consty.TEACHER) {
        router.push('/teacher')
    } else if (role === consty.STUDENT) {
        router.push(`/student/${route.params.studentId}`)
    } else if (role === consty.COADMIN) {
        router.push('/college-admin')
    } else if (role === consty.ADMIN) {
        router.push('/super-admin')
    }
}
const clearQuery=(queryClient:QueryClient)=>{
    queryClient.clear()
}
const toUtils = (util: string) => {
    let path = ''
    switch (util) {
        case 'showSelfMessage':
            path = '/show'
            break
        case 'updateSelfPasssword':
            path = '/settings'
            break
        case 'logout':
            userStore.clear()
            clearQuery(queryClient)
            path = '/login'
            break
    }
    router.push(path)
}
</script>
