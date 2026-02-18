<template>
    <el-row class="header-row">
        <el-col :span="21" @click="backToMainPage" class="col-back">
            <el-icon :style="{cursor:'pointer'}"><House /></el-icon>
        </el-col>
        <!-- 工具栏 -->
        <el-col :span="3" class="col-dropdown">
            <div>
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
import { CommonService } from '@/services/CommonService'
import * as consty from '@/services/Const'
import { House } from '@element-plus/icons-vue'

const role = CommonService.getRole()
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
    font-size: 35px;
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
</style>
