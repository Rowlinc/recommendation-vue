<template>
    <!-- <div class="rule-management"> -->
    <div class="content-container">
        <!-- 左侧指标点部分 -->
        <div class="left-panel">
            <div class="panel-header">
                <h3>指标点管理</h3>
            </div>
            <div class="indicator-tree">
                <el-tree
                    :data="activeNodes"
                    node-key="id"
                    :props="treePropConfig"
                    :default-expanded-keys="activeExpandedKeys"
                    @node-click="handleNodeClick"
                    :expand-on-click-node="true">
                    <template #default="{ data }">
                        <div class="tree-node-content">
                            <div class="node-info">
                                <span class="node-name">{{ data.name }}</span>
                                <el-tag size="small" type="info">
                                    最大分数: {{ data.maxCourse }}
                                </el-tag>
                                <el-tag size="small" type="warning">
                                    最大项数: {{ data.maxCount }}
                                </el-tag>
                                <el-tooltip
                                    v-if="data.description"
                                    :content="data.description"
                                    placement="top">
                                    <el-icon><InfoFilled /></el-icon>
                                </el-tooltip>
                            </div>
                            <div class="node-actions">
                                <el-button-group>
                                    <el-button
                                        type="danger"
                                        size="small"
                                        @click.stop="handleNodeDelete(data.id)"
                                        :disabled="data.children && data.children.length > 0">
                                        删除
                                    </el-button>
                                    <el-button
                                        type="warning"
                                        size="small"
                                        @click.stop="handleNodeChange(data)">
                                        修改
                                    </el-button>
                                    <el-button
                                        type="primary"
                                        size="small"
                                        @click.stop="handleNodeAdd(data.id)">
                                        添加子节点
                                    </el-button>
                                </el-button-group>
                            </div>
                        </div>
                        <ChangeConfirm
                            title="删除指标项"
                            v-model="showDeleteNodeDialog"
                            :cancel_func="handleDeleteNodeCancel"
                            :confirm_func="handleDeleteNodeConfirm"
                            @keydown.enter.prevent>
                            <div>确定删除指标项[{{ data.name }}]吗?</div>
                            <div>注意:若指标点有子项不允许删除</div>
                        </ChangeConfirm>
                        <ChangeConfirm
                            title="修改指标项目"
                            v-model="showChangeNodeDialog"
                            :cancel_func="handleChangeNodeCancel"
                            :confirm_func="handleChangeNodeConfirm"
                            @keydown.enter.prevent>
                            <el-form :model="changeNodeForm">
                                <el-form-item prop="name" label="指标点名字:">
                                    <el-input
                                        v-model="changeNodeForm.name"
                                        placeholder="请输入指标点名字"
                                        clearable />
                                </el-form-item>
                                <el-form-item prop="maxCourse" label="本指标点最高得分:">
                                    <el-input-number
                                        v-model="changeNodeForm.maxCourse"
                                        :min="0"
                                        :max="100"
                                        :step="0.1"
                                        :precision="1"
                                        controls-position="right"
                                        style="width: 100%" />
                                </el-form-item>
                                <el-form-item
                                    prop="maxCount"
                                    label="本指标点最大项数(0代表不限项):">
                                    <el-input-number
                                        v-model="changeNodeForm.maxCount"
                                        :min="0"
                                        :step="1"
                                        controls-position="right"
                                        style="width: 100%" />
                                </el-form-item>
                                <el-form-item prop="description" label="指标点描述">
                                    <el-input
                                        v-model="changeNodeForm.description"
                                        type="textarea"
                                        :row="3" />
                                </el-form-item>
                            </el-form>
                        </ChangeConfirm>
                    </template>
                </el-tree>
                <!-- 根节点添加按钮 -->
                <div class="add-root-node">
                    <el-button type="primary" plain @click="handleNodeAdd(null)">
                        添加根节点
                    </el-button>
                </div>
                <ChangeConfirm
                    title="添加子指标点"
                    v-model="showAddNodeDialog"
                    :cancel_func="handleAddNodeCancel"
                    :confirm_func="handleAddNodeConfirm"
                    label-width="100%"
                    @keydown.enter.prevent>
                    <el-form ref="addNodeFormRef" :model="addNodeForm">
                        <el-form-item prop="name" label="指标点名字:">
                            <el-input
                                v-model="addNodeForm.name"
                                placeholder="请输入指标点名字"
                                clearable />
                        </el-form-item>
                        <el-form-item prop="maxCourse" label="本指标点最高得分:">
                            <el-input-number
                                v-model="addNodeForm.maxCourse"
                                :min="0"
                                :max="100"
                                :step="0.1"
                                :precision="1"
                                controls-position="right"
                                style="width: 100%" />
                        </el-form-item>
                        <el-form-item prop="maxCount" label="本指标点最大项数(0代表不限项):">
                            <el-input-number
                                v-model="addNodeForm.maxCount"
                                :min="0"
                                :step="1"
                                controls-position="right"
                                style="width: 100%" />
                        </el-form-item>
                        <el-form-item prop="description" label="指标点描述">
                            <el-input
                                v-model="addNodeForm.description"
                                type="textarea"
                                placeholder="请输入指标点描述"
                                :row="3" />
                        </el-form-item>
                    </el-form>
                </ChangeConfirm>
            </div>
        </div>

        <!-- 右侧规则部分 -->
        <div class="right-panel">
            <div class="panel-header">
                <h3>计分规则管理</h3>
                <div class="header-actions">
                    <el-button
                        :disabled="activeRules.length === 0"
                        type="danger"
                        @click="showClearRuleDialog = true">
                        清空规则
                    </el-button>
                </div>
            </div>
            <ChangeConfirm
                title="确定删除该大类的计分规则吗"
                v-model="showClearRuleDialog"
                :cancel_func="handleClearRuleCancel"
                :confirm_func="handleClearRuleConfirm" />

            <div class="rules-container">
                <!-- 规则项卡片列表 -->
                <div class="rules-list" v-if="activeRules.length !== 0">
                    <el-card v-for="(rule, index) in activeRules" :key="index" class="rule-card">
                        <template #header>
                            <div class="rule-card-header">
                                <span>规则项 {{ index + 1 }}:{{ rule.name }}</span>
                            </div>
                        </template>
                        <div>规则项占比: {{ rule.proportion }}</div>
                        <div>规则项描述: {{ rule.description }}</div>
                    </el-card>
                </div>

                <!-- 要添加的临时规则项 -->
                <div class="rules-list" v-if="activeRules.length === 0">
                    <el-card v-for="(rule, index) in tempRules" :key="index" class="rule-card">
                        <template #header>
                            <div class="rule-card-header">
                                <span>规则项 {{ index + 1 }}:{{ rule.name }}</span>
                                <el-button
                                    type="danger"
                                    size="small"
                                    @click="spliceTempRule(index)">
                                    删除
                                </el-button>
                            </div>
                        </template>
                        <div>规则项占比: {{ rule.proportion }}</div>
                        <div>规则项描述: {{ rule.description }}</div>
                    </el-card>
                </div>

                <!-- 添加规则项按钮 -->
                <div
                    class="add-rule-btn"
                    v-if="activeRules.length === 0"
                    @click="showAddRuleDialog = true">
                    <el-button type="primary">添加规则项</el-button>
                </div>
                <ChangeConfirm
                    title="添加规则"
                    v-model="showAddRuleDialog"
                    :cancel_func="handleAddRuleCancel"
                    :confirm_func="handleAddRuleConfirm"
                    @keydown.enter.prevent>
                    <el-form ref="addRuleFormRef" :model="addRuleForm">
                        <el-form-item prop="name" label="规则项名字">
                            <el-input
                                v-model="addRuleForm.name"
                                placeholder="请输入规则项名字"
                                clearable />
                        </el-form-item>
                        <el-form-item prop="proportion" label="规则项占比">
                            <el-input-number
                                v-model="addRuleForm.proportion"
                                :min="0"
                                :max="1"
                                :step="0.01"
                                :precision="2"
                                control-position="right"
                                style="width: 100%" />
                        </el-form-item>
                        <el-form-item prop="description" label="规则项描述">
                            <el-input
                                v-model="addRuleForm.description"
                                placeholder="请输入规则项描述"
                                clearable />
                        </el-form-item>
                    </el-form>
                </ChangeConfirm>
            </div>
            <!-- 提交规则项添加 -->
            <div class="submit-section">
                <el-button
                    :disabled="activeRules.length !== 0 || tempRules.length === 0"
                    @click="handleAddRuleSubmit"
                    plain
                    type="primary">
                    提交
                </el-button>
            </div>
            <ChangeConfirm
                title="提交分数规则"
                v-model="showAddRuleSubmitDialog"
                :cancel_func="handleAddRuleSubmitCancel"
                :confirm_func="handleAddRuleSubmitConfirm">
                综合分数=
                <span v-for="(rule, index) in tempRules" :key="index">
                    |{{ rule.name }}*{{ rule.proportion }}|
                </span>
            </ChangeConfirm>
        </div>
    </div>
    <!-- </div> -->
</template>

<script setup lang="ts">
import { ref, computed, toRef } from 'vue'
import { useRoute } from 'vue-router'
import { InfoFilled } from '@element-plus/icons-vue'
import { CollegeAdminService } from '@/services/CollegeAdminService'
import type { TreeNode, InsertNodeDTO, InsertRuleDTO, NodeForShowDTO } from '@/types/index'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { validator } from '@/components/checkFormat/validator'

const route = useRoute()

const { data: broadsAndRulesAndNodes, suspense: getBroadsAndRulesAndNodes } =
    CollegeAdminService.getAllBroadsAndRulesAndNodes()
await getBroadsAndRulesAndNodes()
const { mutateAsync: deleteNodeF } = CollegeAdminService.deleteNode()
const { mutateAsync: insertNodeF } = CollegeAdminService.insertNode()
const { mutateAsync: deleteRuleF } = CollegeAdminService.deleteRules()
const { mutateAsync: insertRuleF } = CollegeAdminService.insertRules()

//数据管理
const activeBroadId = toRef(() => route.params.broadId as string)
const { mutateAsync: changeNodeF } = CollegeAdminService.changeNode(activeBroadId.value)
const activeRules = computed(() => {
    if (!activeBroadId.value) return []
    return (
        broadsAndRulesAndNodes.value?.find((item) => item.broad?.id === activeBroadId.value)
            ?.rules || []
    )
})
const activeNodes = computed(() => {
    if (!activeBroadId.value) return []
    return (
        broadsAndRulesAndNodes.value?.find((item) => item.broad?.id === activeBroadId.value)
            ?.nodes || []
    )
})
const treePropConfig = {
    label: 'name',
    children: 'children'
}

//*节点点击
const activeExpandedKeys = ref<string[]>([activeNodes.value[0]?.id || ''])
const handleNodeClick = (data: TreeNode) => {
    if (!data.children || !data.children.length) return
    //若当前为展开则折叠
    if (activeExpandedKeys.value.includes(data.id!)) {
        activeExpandedKeys.value = activeExpandedKeys.value.filter((item) => item !== data.id)
    } else {
        activeExpandedKeys.value.push(data.id!)
    }
}

//*删除指标点(若有子节点不允许删除)
const showDeleteNodeDialog = ref(false)
const deleteNodeIdR = ref('')
const handleNodeDelete = (nodeId: string) => {
    deleteNodeIdR.value = nodeId
    showDeleteNodeDialog.value = true
}
const handleDeleteNodeCancel = () => {
    deleteNodeIdR.value = ''
    showDeleteNodeDialog.value = false
}
const handleDeleteNodeConfirm = async () => {
    if (!deleteNodeIdR.value) {
        createMessageDialog('需要先选中要删除的节点')
        deleteNodeIdR.value = ''
        showDeleteNodeDialog.value = false
    }
    try {
        await deleteNodeF(deleteNodeIdR.value)
    } finally {
        deleteNodeIdR.value = ''
        showDeleteNodeDialog.value = false
    }
}

//*添加指标点
const showAddNodeDialog = ref(false)
const addNodeFormRef = ref()
const addNodeForm = ref<InsertNodeDTO>({})
const handleNodeAdd = (parentId: string | null) => {
    if (parentId) addNodeForm.value.parentId = parentId
    addNodeForm.value.broadId = activeBroadId.value
    addNodeForm.value.maxCourse = 0
    addNodeForm.value.maxCount = 1
    showAddNodeDialog.value = true
}
const resetAddNodeForm = () => {
    addNodeFormRef.value.resetFields()
    Object.assign(addNodeForm.value, {
        name: '',
        maxCourse: 0,
        maxCount: 0,
        parentId: '',
        broadId: '',
        description: ''
    })
}
const handleAddNodeCancel = () => {
    resetAddNodeForm()
    showAddNodeDialog.value = false
}
const handleAddNodeConfirm = async () => {
    if (!addNodeForm.value.broadId) {
        createMessageDialog('请先选择大类!')
        resetAddNodeForm()
        showAddNodeDialog.value = false
    }
    if (!addNodeForm.value.parentId) {
        if (activeNodes.value.find((item) => item.name === addNodeForm.value.name)) {
            createMessageDialog('该指标点已存在!')
            return
        }
    } else {
        const parentNode = activeNodes.value.find((item) => item.id === addNodeForm.value.parentId)
        if (parentNode?.children?.find((item) => item.name === addNodeForm.value.name)) {
            createMessageDialog('该指标点已存在!')
            return
        }
    }
    const result = validator.checkName(addNodeForm.value.name, 30)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '未知错误')
        return
    }
    try {
        await insertNodeF(addNodeForm.value)
    } finally {
        resetAddNodeForm()
        showAddNodeDialog.value = false
    }
    createElNotificationSuccess('指标点添加成功')
}

//*清空规则
const showClearRuleDialog = ref(false)
const handleClearRuleCancel = () => {
    showClearRuleDialog.value = false
}
const handleClearRuleConfirm = async () => {
    if (!activeBroadId.value) {
        createMessageDialog('请先选择大类!')
        showClearRuleDialog.value = false
        return
    }
    try {
        await deleteRuleF(activeBroadId.value)
    } finally {
        showClearRuleDialog.value = false
    }
    createElNotificationSuccess('计分规则删除成功!')
}

//*添加规则
const showAddRuleDialog = ref(false)
const showAddRuleSubmitDialog = ref(false)
const addRuleFormRef = ref()
const addRuleForm = ref<InsertRuleDTO>({})
const tempRules = ref<InsertRuleDTO[]>([])
const resetAddRuleForm = () => {
    addRuleFormRef.value.resetFields()
    Object.assign(addNodeForm.value, {
        name: '',
        proportion: 0,
        broadId: '',
        description: ''
    })
}
const handleAddRuleCancel = () => {
    resetAddRuleForm()
    showAddRuleDialog.value = false
}
const handleAddRuleConfirm = () => {
    addRuleForm.value.broadId = activeBroadId.value
    if (!addRuleForm.value.broadId) {
        createMessageDialog('请先选择大类!')
        resetAddRuleForm()
        showAddRuleDialog.value = false
        return
    }
    const result = validator.checkName(addRuleForm.value.name, 15)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '未知错误')
        return
    }
    const rule = {
        name: addRuleForm.value.name,
        proportion: addRuleForm.value.proportion,
        broadId: addRuleForm.value.broadId,
        description: addRuleForm.value.description
    } as InsertRuleDTO
    tempRules.value.push(rule)
    resetAddRuleForm()
    showAddRuleDialog.value = false
}
const spliceTempRule = (index: number) => {
    tempRules.value.splice(index, 1)
}
//提交规则
const handleAddRuleSubmit = () => {
    let sum = 0
    tempRules.value.forEach((item) => (sum += item.proportion!))
    if (sum !== 1) {
        createMessageDialog('各规则项占比之和必须为1,请修改后重新提交!')
        return
    }
    showAddRuleSubmitDialog.value = true
}
const handleAddRuleSubmitCancel = () => {
    showAddRuleSubmitDialog.value = false
}
const handleAddRuleSubmitConfirm = async () => {
    try {
        await insertRuleF(tempRules.value)
    } finally {
        tempRules.value.length = 0
        showAddRuleSubmitDialog.value = false
    }
    createElNotificationSuccess('添加成功')
}
//*修改指标点(名字/最大分数/最大子项/描述)
const showChangeNodeDialog = ref(false)
const changeNodeForm = ref<NodeForShowDTO>({})
const handleNodeChange = (node: TreeNode) => {
    changeNodeForm.value = {
        id: node.id,
        name: node.name,
        maxCount: node.maxCount || 0,
        maxCourse: node.maxCourse || 0,
        description: node.description
    }
    showChangeNodeDialog.value = true
}
const handleChangeNodeCancel = () => {
    Object.assign(changeNodeForm, {})
    showChangeNodeDialog.value = false
}
const handleChangeNodeConfirm = async () => {
    if (!changeNodeForm.value.id) {
        createMessageDialog('获取指标点id出错!请刷新重试')
        Object.assign(changeNodeForm, {})
        showChangeNodeDialog.value = false
        return
    }
    const result = validator.checkName(changeNodeForm.value.name, 30)
    if (!result.value.is_pass) {
        createMessageDialog(result.value.error_message || '')
        return
    }
    try {
        await changeNodeF(changeNodeForm.value)
    } finally {
        Object.assign(changeNodeForm, {})
        showChangeNodeDialog.value = false
    }
    createElNotificationSuccess('修改成功')
}
</script>

<style scoped>
.content-container {
    display: flex;
    flex: 1; /*填满父容器剩余所有空间*/
    gap: 20px; /*子元素间距*/
    padding-top: 20px;
}

.left-panel,
.right-panel {
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    display: flex;
    flex: 1;
    flex-direction: column; /*主轴方向垂直*/
    overflow: auto; /*溢出时显示滚动条*/
    min-width: 400px;
}

.panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    background: #e5e1e1;
}

.panel-header h3 {
    margin: 0;
    font-size: 16px;
    color: black;
}

.indicator-tree {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    position: relative;
}

.tree-node-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding: 8px 0;
}

.node-info {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 2px;
    flex-wrap: wrap;
}

.node-name {
    font-weight: 500;
    color: #333;
    margin-right: 8px;
}

.node-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.3s;
}

:deep(.el-tree-node__content) {
    height: auto;
    min-height: 40px;
    padding: 8px 0;
}

:deep(.el-tree-node__content:hover) .node-actions {
    opacity: 1;
}

.add-root-node {
    padding: 20px 0 0 0;
    text-align: center;
    border-top: 1px dashed #e8e8e8;
    margin-top: 20px;
}

.rules-container {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}

.rules-list {
    display: grid;
    /* grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); */
    gap: 20px;
    margin-bottom: 20px;
}

.rule-card {
    transition: all 0.3s;
}

.rule-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.rule-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.rule-form {
    margin: -20px 0;
}

:deep(.el-form-item) {
    margin-bottom: 16px;
}

:deep(.el-form-item:last-child) {
    margin-bottom: 0;
}

.proportion-tip {
    font-size: 12px;
    color: #999;
    margin-left: 8px;
}

.add-rule-btn {
    margin-top: 0;
    text-align: center;
}

.submit-section {
    padding: 20px;
    text-align: center;
    border-top: 1px solid #e8e8e8;
}
</style>
