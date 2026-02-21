<template>
    <div class="apply-management">
        <!-- 根指标导航 -->
        <div class="apply-list-container">
            <div v-if="!activeApplies?.length" class="empty-state">
                <el-empty description="暂无申请记录" />
            </div>
            <div v-else class="apply-list">
                <el-card v-for="(apply, index) in activeApplies" :key="index">
                    <el-row class="card-row">
                        <el-col
                            :span="9"
                            @click="handleFindFiles(apply.id || '')"
                            class="apply-name">
                            申请项:{{ apply.name }}
                        </el-col>
                        <el-col :span="3">
                            <el-tag size="large" type="info">
                                当前得分:{{ apply.course || 0 }}
                            </el-tag>
                        </el-col>
                        <el-col :span="5">
                            <el-tag size="large" type="warning">审核状态:{{ apply.status }}</el-tag>
                        </el-col>
                        <el-col :span="4">
                            <el-button
                                :disabled="apply.status !== REJECTED"
                                circle
                                type="info"
                                @click.stop="RejectReasonShow(apply.rejectReason || '')"
                                class="reason-btn">
                                <el-icon><InfoFilled /></el-icon>
                            </el-button>
                        </el-col>
                        <el-col :span="3">
                            <el-button
                                circle
                                type="danger"
                                @click.stop="handleApplyDelete(apply.id || '', apply.status || '')">
                                <el-icon><Delete /></el-icon>
                            </el-button>
                        </el-col>
                    </el-row>
                </el-card>
                <ChangeConfirm
                    title="确定要删除该申请项吗?请检查申请项中是否存在文件"
                    v-model="showDeleteApplyDialog"
                    :cancel_func="handleDeleteApplyCancel"
                    :confirm_func="handleDeleteApplyConfirm"
                    @keydown.enter.prevent />
            </div>
        </div>

        <el-button class="add-apply-btn" plain :icon="Plus" circle @click.stop="handleApplyAdd" />
        <el-dialog v-model="showAddApplyDialog">
            <ItemNode
                :nodes="activeNodes || []"
                v-if="showAddApplyDialog"
                :path="
                    rootNodes?.find((item) => item.rootNodeId === activeRootNodeId)?.rootNodeName ||
                    ''
                " />
        </el-dialog>

        <ChangeConfirm
            title="确定提交申请吗?"
            v-model="showConfirmAddApplyDialog"
            :cancel_func="() => (showConfirmAddApplyDialog = false)"
            :confirm_func="handleConfirmAddApplyConfirm"
            @keydown.enter.prevent>
            <p>要申请的指标路径为:{{ rootAndSonNodes?.name }}</p>
        </ChangeConfirm>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, toRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Delete, InfoFilled, Plus } from '@element-plus/icons-vue'
import { StudentService } from '@/services/StudentService'
import { REJECTED, REVIEWED } from '@/services/Const'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import ItemNode from './treenode/ItemNode.vue'

const route = useRoute()
const router = useRouter()

//请求
const { data: rootNodes, suspense: getRootNodes } = StudentService.getRootNodesAndApplies()
await getRootNodes()
const { mutateAsync: deleteApplyF } = StudentService.deleteApply()
const { mutateAsync: insertApplyF } = StudentService.addApply()

//数据管理
const activeRootNodeId = toRef(() => route.params.rootNodeId as string)
const { data: rootAndSonNodes } = StudentService.listSonNodes(
    activeRootNodeId,
    !!activeRootNodeId.value
)
const activeNodes = computed(() => rootAndSonNodes.value?.children)

const activeApplies = computed(() => {
    if (!activeRootNodeId.value) return []
    return rootNodes.value?.find((item) => item.rootNodeId === activeRootNodeId.value)?.apply
})

//*显示申请下的文件
const handleFindFiles = (applyId: string) => {
    if (!applyId) return
    const currentPath = route.path.endsWith('/') ? route.path.slice(0, -1) : route.path
    router.push(`${currentPath}/${applyId}/docs`)
}

//*显示驳回原因的模态框
const RejectReasonShow = (reason: string) => {
    createMessageDialog(`驳回原因为:${reason}`)
}

//*删除申请
const showDeleteApplyDialog = ref(false)
const deleteApplyId = ref('')
const handleApplyDelete = (applyId: string, applyStatus: string) => {
    if (applyStatus === REVIEWED) {
        createMessageDialog('成绩已认定,无法进行修改!')
        return
    }
    deleteApplyId.value = applyId
    showDeleteApplyDialog.value = true
}
const handleDeleteApplyCancel = () => {
    deleteApplyId.value = ''
    showDeleteApplyDialog.value = false
}
const handleDeleteApplyConfirm = async () => {
    if (!deleteApplyId.value) {
        createMessageDialog('未选择申请!')
        deleteApplyId.value = ''
        showDeleteApplyDialog.value = false
    }
    try {
        await deleteApplyF(deleteApplyId.value)
    } finally {
        deleteApplyId.value = ''
        showDeleteApplyDialog.value = false
    }
    createElNotificationSuccess('申请项删除成功!')
}

//*添加申请
const showAddApplyDialog = ref(false)
const showConfirmAddApplyDialog = ref(false)
const activeNodeId = ref('')
const handleApplyAdd = () => {
    activeNodeId.value = rootAndSonNodes.value?.id || ''
    //若根节点下有子节点,进入选择子节点dialog
    if (rootAndSonNodes.value?.children?.length) {
        showAddApplyDialog.value = true
        return
    }
    //若没有子节点,根节点下若有申请则不允许重复添加
    if (activeApplies.value?.length) {
        createMessageDialog('申请已存在,请勿重复申请!')
        return
    }
    //进入提交dialog
    showConfirmAddApplyDialog.value = true
}

const handleConfirmAddApplyConfirm = async () => {
    if (!activeNodeId.value) {
        createMessageDialog('未获取到指标点id!')
        showConfirmAddApplyDialog.value = false
        return
    }
    try {
        await insertApplyF(activeNodeId.value)
    } finally {
        showConfirmAddApplyDialog.value = false
    }
    createElNotificationSuccess('申请添加成功!')
}
</script>

<style scoped>
.apply-management {
    padding: 20px;
    position: relative;
}

.apply-list-container {
    margin-top: 20px;
    min-height: 300px;
}

.apply-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.card-row {
    width: 100%;
}

.card-row .el-col {
    padding: 10px;
    display: flex;
    align-items: center;
}

.apply-name:hover {
    color: rgb(0, 132, 255);
    cursor: pointer;
}

.reason-btn {
    padding: 0;
}

.add-apply-btn {
    position: fixed;
    right: 60px;
    bottom: 60px;
    width: 60px;
    height: 60px;
    z-index: 1001;
    font-size: 24px;
    box-shadow: var(--add-btn-shadow);
}

.selected-card {
    border: 2px solid rgb(59, 106, 207) !important;
}
</style>
