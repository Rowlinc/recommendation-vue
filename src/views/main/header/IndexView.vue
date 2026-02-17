<template>
    <el-row class="header-row" vertical-align="middle">
        <el-col :span="1" @click="backToMainPage" class="col-back">
            <House />
        </el-col>
        <!-- 基于权限加载功能栏 -->
        <el-col :span="20">
            <component :is="menuComponent" />
        </el-col>
        <!-- 工具栏 -->
        <el-col :span="3" class="col-dropdown">
            <div class="col-div">
                <el-dropdown trigger="click" @command="toUtils" class="dropdown">
                    <span>个人中心</span>
                    <template #dropdown>
                        <el-dropdown-menu>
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
import { defineAsyncComponent, type Component } from 'vue'
import { CommonService } from '@/services/CommonService'
import * as consty from '@/services/Const'
import { House } from '@element-plus/icons-vue'

const role = CommonService.getRole()

let menuComponent: Component
if (role === consty.TEACHER) {
    menuComponent = defineAsyncComponent(() => import('./teacher/IndexView.vue'))
} else if (role === consty.STUDENT) {
    menuComponent = defineAsyncComponent(() => import('./student/IndexView.vue'))
} else if (role === consty.COADMIN) {
    menuComponent = defineAsyncComponent(() => import('./collegeAdmin/IndexView.vue'))
}
const backToMainPage = () => {
    if (role === consty.TEACHER) {
        router.push('/teacher')
    } else if (role === consty.STUDENT) {
        router.push('/student')
    } else if (role === consty.COADMIN) {
        router.push('/college-admin')
    } else if (role === consty.ADMIN) {
        router.push('/super-admin')
    }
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
            sessionStorage.clear()
            path = '/login'
            break
    }
    router.push(path)
}
</script>

<style scoped>
.header-row {
    background-color: var(--main-theme-color);
    height: 10vh;
}
.col-back {
    color: white;
    padding: 10px;
}
.col-dropdown {
    display: flex;
    justify-content: center; /* 水平居中 */
    align-items: center; /* 垂直居中 */
    cursor: pointer;
}
.dropdown {
    font-size: large;
    color: white;
}

.logout-icon {
    color: rgb(235, 241, 234);
}

.logout-icon:hover {
    cursor: pointer;
    color: #14a5ee;
    transition: color 0.2s ease-in-out;
}
</style>
