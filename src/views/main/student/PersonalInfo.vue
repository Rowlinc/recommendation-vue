<template>
    <div class="flex justify-center items-center">
        <el-card class=" w-1/2 mt-12">
            <el-form>
                <el-form-item label="姓名:">
                    {{ studentMessage?.name }}
                </el-form-item>
                <el-form-item label="用户名:">
                    {{ studentMessage?.account }}
                </el-form-item>
                <el-form-item label="手机号码:">
                    {{ studentMessage?.phone }}
                </el-form-item>
                <el-form-item label="加权成绩:">
                    {{ studentMessage?.course }}
                </el-form-item>
                <el-form-item label="总成绩核定状态:">
                    {{ studentMessage?.verified === VERIFIED ? '已核定' : '未核定' }}
                </el-form-item>
                <el-form-item label="最终核定成绩:">
                    {{ studentMessage?.verified === VERIFIED ? studentMessage.score : '未核定' }}
                </el-form-item>
                <el-form-item label="核定排名:">
                    {{ studentMessage?.verified === VERIFIED ? studentMessage.ranking : '未核定' }}
                </el-form-item>
                <el-form-item label="核定建议:">
                    {{ studentMessage?.verified === VERIFIED ? studentMessage.comment : '未核定' }}
                </el-form-item>
            </el-form>
        </el-card>
    </div>
</template>
<script setup lang="ts">
import { CommonService } from '@/services/CommonService'
import { VERIFIED } from '@/services/Const'
import { useUserStore } from '@/stores/UserStore'

const userS = useUserStore().userS
const { data: studentMessage } = CommonService.findStudentAllMessage(
    userS.value?.id || '',
    !!userS.value?.id
)
</script>
