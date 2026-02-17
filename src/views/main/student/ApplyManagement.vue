<template>
    <div class="apply-management">
        <!-- 根指标导航 -->
        <el-tabs v-model="activeRootNodeId" @tab-click="handleTabClick">
            <!-- 展示申请 -->
            <el-tab-pane
                v-for="(rootNode, index) in rootNodes"
                :key="index"
                :label="rootNode.rootNodeName || '未命名指标点'"
                :name="rootNode.rootNodeId || ''">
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
                                    <el-tag size="large" type="warning">
                                        审核状态:{{ apply.status }}
                                    </el-tag>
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
                                        @click.stop="
                                            handleApplyDelete(apply.id || '', apply.status || '')
                                        ">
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
            </el-tab-pane>

            <el-button
                class="add-apply-btn"
                plain
                :icon="Plus"
                circle
                @click.stop="handleApplyAdd" />
            <ChangeConfirm
                title="添加申请"
                v-model="showAddApplyDialog"
                :cancel_func="handleAddApplyCancel"
                :confirm_func="handleAddApplyConfirm"
                :disabled="addApplyConfirmIsDisabled"
                @keydown.enter.prevent>
                <div>
                    <el-card
                        v-for="(node, index) in currentLevelNodes"
                        :key="index"
                        @click.stop="chooseNode(node)"
                        :class="{ 'selected-card': node.id === activeNodeId }">
                        <div>{{ node.name }}</div>
                        <div>
                            <el-tag type="info">最大分数:{{ node.maxCourse }}</el-tag>
                            <el-tag type="warning">最大项数:{{ node.maxCount }}</el-tag>
                        </div>
                    </el-card>
                </div>
            </ChangeConfirm>
            <ChangeConfirm
                title="确定提交申请吗?"
                v-model="showConfirmAddApplyDialog"
                :cancel_func="handleAddApplyCancel"
                :confirm_func="handleConfirmAddApplyConfirm"
                @keydown.enter.prevent>
                <p>要申请的指标路径为:{{ rootAndSonNodes?.name + '-' + currentPath.join('-') }}</p>
            </ChangeConfirm>
        </el-tabs>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Delete, InfoFilled, Plus } from '@element-plus/icons-vue'
import { StudentService } from '@/services/StudentService'
import { REJECTED, REVIEWED } from '@/services/Const'
import type { TabsPaneContext } from 'element-plus'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import type { TreeNode } from '@/types/index'

const route = useRoute()
const router = useRouter()

//请求
const { data: rootNodes, suspense: getRootNodes } = StudentService.getRootNodeService()
await getRootNodes()
const { mutateAsync: deleteApplyF } = StudentService.deleteApply()
const { mutateAsync: insertApplyF } = StudentService.insertApply()

//数据管理
const activeRootNodeId = ref(
    (route.params.rootNodeId as string) || rootNodes.value![0]?.rootNodeId || ''
)
const { data: rootAndSonNodes } = StudentService.getSonNodeService(
    activeRootNodeId,
    () => !!activeRootNodeId.value
)

const handleTabClick = (rootNodeId: TabsPaneContext) => {
    if (!rootNodeId.paneName) {
        router.push('/student/rootNode/apply')
        return
    }
    router.push(`/student/rootNode/${rootNodeId.paneName}/apply`)
}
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
const currentLevelNodes = ref<TreeNode[]>([])
const activeNodeId = ref('')
const addApplyConfirmIsDisabled = ref(true)
const currentPath = ref<string[]>([])
const currentNodeName = ref('')
watch(currentLevelNodes, () => {
    currentPath.value.push(currentNodeName.value)
})
const initAddApplyData = () => {
    showAddApplyDialog.value = false
    showConfirmAddApplyDialog.value = false
    currentLevelNodes.value.length = 0
    activeNodeId.value = ''
    addApplyConfirmIsDisabled.value = true
    currentPath.value.length = 0
    currentNodeName.value = ''
}
const handleApplyAdd = () => {
    initAddApplyData()
    activeNodeId.value = rootAndSonNodes.value?.id || ''
    currentLevelNodes.value = rootAndSonNodes.value?.children || []
    //若根节点下有子节点
    if (rootAndSonNodes.value?.children?.length) {
        showAddApplyDialog.value = true
        return
    }
    //若没有子节点,根节点下若有申请则不允许重复添加
    if (activeApplies.value?.length) {
        createMessageDialog('申请已存在,请勿重复申请!')
        return
    }
    showConfirmAddApplyDialog.value = true
}
const handleAddApplyCancel = () => {
    showAddApplyDialog.value = false
    showConfirmAddApplyDialog.value = false
}
const handleAddApplyConfirm = () => {
    if (activeApplies.value?.some((apply) => apply.nodeId === activeNodeId.value)) {
        createMessageDialog('申请已存在,请勿重复添加')
        showAddApplyDialog.value = false
        return
    }

    currentLevelNodes.value = []
    showAddApplyDialog.value = false
    showConfirmAddApplyDialog.value = true
}
const chooseNode = (parentNode: TreeNode) => {
    if (!parentNode.id) return
    activeNodeId.value = parentNode.id
    currentNodeName.value = parentNode.name || ''

    //没有子节点数组说明已经是叶子节点,判断申请是否重复,不重复的话允许提交
    if (!parentNode.children?.length) {
        addApplyConfirmIsDisabled.value = false
        return
    }
    //不为叶子节点就把节点数组替换为选中节点的子节点数组
    currentLevelNodes.value = parentNode.children
}
const handleConfirmAddApplyConfirm = async () => {
    if (!activeNodeId.value) {
        createMessageDialog('未选中指标点!')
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
