<template>
    <div class="student-apply-container">
        <el-button type="warning" @click="returnToMajor" :style="{'margin-bottom':'10px'}">返回</el-button>
        <div v-if="studentAllMessage">
            <el-card class="final-submit-container">
                <el-row>
                    <el-col :span="5">
                        <div>
                            <el-icon><User /></el-icon>
                            {{ studentAllMessage?.name }}
                        </div>
                    </el-col>
                    <el-col :span="10">
                        <el-tag type="info">加权成绩:{{ studentAllMessage?.course }}</el-tag>
                    </el-col>
                    <el-col :span="3">
                        <el-tag
                            :type="studentAllMessage?.verified === VERIFIED ? 'success' : 'danger'">
                            终审成绩:{{
                                studentAllMessage?.verified === VERIFIED
                                    ? studentAllMessage.score
                                    : '未裁定'
                            }}
                        </el-tag>
                    </el-col>

                    <el-col :span="3">
                        <el-tag
                            :type="studentAllMessage?.verified === VERIFIED ? 'success' : 'danger'">
                            终审排名:{{
                                studentAllMessage?.verified === VERIFIED
                                    ? studentAllMessage.ranking
                                    : '未裁定'
                            }}
                        </el-tag>
                    </el-col>
                    <el-col :span="3">
                        <el-button
                            :disabled="finalScoreDisabled"
                            type="warning"
                            @click.stop="handleFinalScoreClick">
                            {{ studentAllMessage?.verified === VERIFIED ? '重新裁定' : '裁定' }}
                        </el-button>
                    </el-col>
                </el-row>
            </el-card>
            <ChangeConfirm
                title="确定要将已经裁定完成的学生改为未裁定吗?"
                v-model="showToUnverifiedDialog"
                :cancel_func="() => (showToUnverifiedDialog = false)"
                :confirm_func="handleToUnverifiedConfirm"
                @keydown.prevent />
            <ChangeConfirm
                title="终审裁定"
                v-model="showFinalScoreDialog"
                :cancel_func="handleFinalScoreCancel"
                :confirm_func="handleFinalScoreConfirm"
                @keydown.enter.prevent>
                <el-card :style="{ 'margin-bottom': '10px' }">
                    <div :style="{ 'padding-bottom': '10px' }">分数规则评定为:</div>
                    <div
                        v-for="(rule, index) in rules"
                        :key="index"
                        :style="{ 'padding-bottom': '10px' }">
                        {{ rule.name }}
                        <el-input-number
                        v-model="arr[index]"
                        :min="0"
                        :max="100"
                        :step="0.01"
                        :precision="2"
                        />
                        *{{ rule.proportion }}{{ `(${rule.description})` }}
                    </div>
                    <div :style="{color:'red'}">推免材料总分为:{{ activeSumCourse }}</div>
                    <div :style="{color:'red'}">加权分数为:{{ studentAndAppliesAndDocs?.course }}</div>
                </el-card>
                <div>总分为:{{ sumScore }}</div>
                <el-form :model="finalScoreForm">
                    <!-- <el-form-item label="核验分数" prop="score" required>
                        <el-input-number
                            v-model="finalScoreForm.score"
                            :min="0"
                            :max="100"
                            :step="0.01"
                            :precision="2" />
                    </el-form-item> -->
                    <el-form-item label="审核意见" prop="comment">
                        <el-input
                            v-model="finalScoreForm.comment"
                            type="textarea"
                            :rows="5"
                            placeholder="请输入终审意见(可选)"
                            show-word-limit />
                    </el-form-item>
                </el-form>
            </ChangeConfirm>
        </div>
        <div class="score-container">
            <div class="left-panel">
                <div class="indicator-tree">
                    <el-tree
                        :data="nodes"
                        node-key="id"
                        :props="treePropConfig"
                        :default-expanded-keys="activeExpandedKeys"
                        @node-click="handleNodeClick"
                        :expand-on-click="true">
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
                            </div>
                        </template>
                    </el-tree>
                </div>
                <div
                    :style="{
                        color: 'red',
                        padding: '20px'
                    }">
                    tips:请注意查看学生提交材料数量是否超过限项,得分是否超过限分
                </div>
            </div>

            <div class="right-panel">
                <el-card>
                    <div :style="{ 'padding-bottom': '20px' }">
                        <div class="title-item">
                            <span>{{ activeApplyAndDocs?.apply?.name }}</span>
                            <el-tag
                                v-if="activeApplyAndDocs?.apply?.name"
                                :type="
                                    activeApplyAndDocs?.apply?.status === REVIEWING
                                        ? 'danger'
                                        : 'success'
                                ">
                                {{
                                    activeApplyAndDocs?.apply?.status === REJECTED
                                        ? '已驳回'
                                        : activeApplyAndDocs?.apply?.status === REVIEWED
                                          ? '已审核'
                                          : '未审核'
                                }}
                            </el-tag>
                            <el-button
                                v-if="activeApplyAndDocs?.apply?.name"
                                :type="
                                    activeApplyAndDocs?.apply?.status === REVIEWED
                                        ? 'danger'
                                        : 'warning'
                                "
                                @click.stop="handleSubmitClick"
                                size="small">
                                {{
                                    activeApplyAndDocs?.apply?.status === REVIEWED
                                        ? '修改审核状态'
                                        : '评分'
                                }}
                            </el-button>
                        </div>
                        <div v-if="activeApplyAndDocs?.apply?.name">
                            当前分数:{{
                                activeApplyAndDocs?.apply?.course === 0
                                    ? '无分数'
                                    : activeApplyAndDocs?.apply?.course
                            }}
                        </div>
                    </div>
                    <ChangeConfirm
                        title="确定修改审核状态为'未审核'吗?该操作会将当前分数清空"
                        v-model="showChangeStatusDialog"
                        :cancel_func="() => (showChangeStatusDialog = false)"
                        :confirm_func="handleChangeStatusConfirm"
                        @keydown.prevent />
                    <ChangeConfirm
                        title="评分"
                        v-model="showSubmitApplyDialog"
                        :cancel_func="handleSubmitApplyCancel"
                        :confirm_func="handleSubmitApplyConfirm"
                        @keydown.enter.prevent>
                        <el-form :model="submitForm">
                            <el-form-item label="分数" prop="course" required>
                                <el-input-number
                                    v-model="submitForm.course"
                                    :min="0"
                                    :max="activeNode.maxCourse===0?100:activeNode.maxCourse"
                                    :step="0.1"
                                    :precision="1" />
                            </el-form-item>

                            <el-form-item label="审核意见" prop="suggestion">
                                <el-input
                                    v-model="submitForm.suggestion"
                                    type="textarea"
                                    :rows="5"
                                    placeholder="请输入审核意见（可选）"
                                    show-word-limit />
                            </el-form-item>
                        </el-form>
                    </ChangeConfirm>
                    <el-card
                        v-for="(doc, index) in activeApplyAndDocs?.docs"
                        :key="index"
                        :style="{ 'margin-bottom': '10px' }">
                        <div class="doc-name" @click="openFile(doc.id || '')">
                            <el-icon><User /></el-icon>
                            {{ doc.name }}
                        </div>
                    </el-card>
                </el-card>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import { CollegeAdminService } from '@/services/CollegeAdminService'
import { type StudentResp, type ApplyScoreDTO, type TreeNode, type VerifiedReq } from '@/types'
import { ref, computed, toRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { User, InfoFilled } from '@element-plus/icons-vue'
import { CommonService } from '@/services/CommonService'
import { REJECTED, REVIEWED, REVIEWING, VERIFIED } from '@/services/Const'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'

const route = useRoute()
const router = useRouter()

const activeBroadId = toRef(() => route.params.broadId as string)
watch(activeBroadId, (newValue, oldValue) => {
    if (!oldValue) return
    router.push(`/college-admin/${newValue}/major`)
})
const activeStudentId = toRef(() => route.params.studentId as string)
const activeMajorId = toRef(()=>route.params.majorId as string)
const activeNodeId = ref('')
const activeNode = ref<TreeNode>({})
const { data: nodes } = CollegeAdminService.listNodesInBroad(
    activeBroadId.value,
    !!activeBroadId.value
)
const { data: studentAndAppliesAndDocs } = CollegeAdminService.getStudentAndAppliesAndDocs(
    activeStudentId,
    !!activeStudentId.value
)
const { data: studentAllMessage } = CommonService.findStudentAllMessage(
    activeStudentId.value,
    !!activeStudentId.value
)
const { data: students }=CollegeAdminService.listAllStudentsInMajor(activeMajorId.value,!!activeMajorId.value)
const { data: rules } = CollegeAdminService.findRules(activeBroadId.value, !!activeBroadId.value)
const { mutateAsync: changeApplyStatusF } = CollegeAdminService.changeApplyStatus(activeStudentId.value)
const { mutateAsync: submitApplyF } = CollegeAdminService.submitApply(activeStudentId.value)
const { mutateAsync: toUnverifiedF } = CollegeAdminService.changeVerified(activeStudentId.value)
const { mutateAsync: submitFinalScoreF } = CollegeAdminService.submitFinalScore(activeStudentId.value)

// const activeRules = computed(() => {
//     if (!rules.value?.length) return
//     return rules.value?.map((item) => `${item.name}*${item.proportion} (${item.description})`)
// })
const treePropConfig = {
    label: 'name',
    children: 'children'
}
const activeApplyAndDocs = computed(() =>
    studentAndAppliesAndDocs.value?.applyAndDocs?.find(
        (item) => item.apply?.nodeId === activeNodeId.value
    )
)

//返回本专业学生列表
const returnToMajor = () => {
    if(!activeMajorId.value)return
    router.push(`/college-admin/${activeBroadId.value}/major/${activeMajorId.value}/student`)
}

//计算总成绩
const arr=ref(new Array<number>(rules.value?.length||0))
const sumScore=computed(()=>{
    if(!arr.value.length)return 0
    let sum=0
    for(let i=0; i<arr.value.length;i++){
        sum+=arr.value[i]!*(rules.value![i]?.proportion||0)
    }
    return Number(sum.toFixed(2))
})

//若尚未评审完所有
const finalScoreDisabled = computed(() => {
    if (!studentAndAppliesAndDocs.value) return true
    studentAndAppliesAndDocs.value.applyAndDocs?.forEach((element) => {
        if (element.apply?.status === REVIEWED) return true
        if (element.apply?.status === REJECTED) {
            rejectedApplies.value.push(element.apply.name || '')
        }
    })
    return false
})
const rejectedApplies = ref<string[]>([])
const activeExpandedKeys = ref<string[]>([nodes.value![0]?.id || ''])

//*展开/关闭节点
const handleNodeClick = (data: TreeNode) => {
    if (!data.children || !data.children.length) {
        activeNodeId.value = data.id || ''
        activeNode.value = data
        return
    }
    if (activeExpandedKeys.value.includes(data.id!)) {
        activeExpandedKeys.value.filter((item) => item !== data.id)
    } else {
        activeExpandedKeys.value.push(data.id!)
    }
}

//*打开文件
const openFile = (docId: string) => {
    if (!docId) return
    CommonService.openFile(docId)
}

//*点击事件:评分/修改审核状态
const showChangeStatusDialog = ref(false)
const handleSubmitClick = () => {
    if (activeApplyAndDocs.value?.apply?.status === REVIEWED) {
        showChangeStatusDialog.value = true
    } else {
        handleApplySubmit()
    }
}
//*修改审核状态
const handleChangeStatusConfirm = async () => {
    if (!activeApplyAndDocs.value?.apply?.id) {
        createMessageDialog('未获取到申请id,请刷新重试')
        showChangeStatusDialog.value = false
        return
    }
    try {
        await changeApplyStatusF(activeApplyAndDocs.value.apply.id)
    } finally {
        showChangeStatusDialog.value = false
    }
    createElNotificationSuccess('修改成功')
}
//*打分
const showSubmitApplyDialog = ref(false)
const submitForm = ref<ApplyScoreDTO>({})
const handleApplySubmit = () => {
    Object.assign(submitForm.value, {
        applyId: activeApplyAndDocs.value?.apply?.id,
        course: 0,
        suggestion: ''
    })
    showSubmitApplyDialog.value = true
}
const handleSubmitApplyCancel = () => {
    Object.assign(submitForm.value, {})
    showSubmitApplyDialog.value = false
}
const handleSubmitApplyConfirm = async () => {
    if (!submitForm.value.applyId) {
        createMessageDialog('申请id获取失败,请刷新重试')
        Object.assign(submitForm.value, {})
        showSubmitApplyDialog.value = false
        return
    }
    if (!submitForm.value.course) submitForm.value.course = 0
    try {
        await submitApplyF(submitForm.value)
    } finally {
        Object.assign(submitForm.value, {})
        showSubmitApplyDialog.value = false
    }
    createElNotificationSuccess('打分成功')
}
//终审裁定
const showToUnverifiedDialog = ref(false)
const handleFinalScoreClick = () => {
    if (rejectedApplies.value.length !== 0) {
        createMessageDialog(
            `该学生的${rejectedApplies.value}申请项为驳回状态,直接裁定将按零分计,确定直接裁定吗?`
        )
    }
    if (studentAllMessage.value?.verified === VERIFIED) {
        showToUnverifiedDialog.value = true
    } else {
        handleFinalScore()
    }
}
//状态改为未裁定状态
const handleToUnverifiedConfirm = async () => {
    if (!activeStudentId.value) {
        createMessageDialog('未找到学生id,请刷新重试!')
        showToUnverifiedDialog.value = false
        return
    }
    try {
        await toUnverifiedF()
    } finally {
        showToUnverifiedDialog.value = false
    }
    createElNotificationSuccess('修改完成')
}
//终审裁定
const activeSumCourse=computed(()=>{
    let sum=0
    if(!studentAndAppliesAndDocs.value)return 0
    studentAndAppliesAndDocs.value.applyAndDocs?.forEach(item=>{
        if(!item.apply?.course)item.apply!.course=0
        sum=sum+item.apply!.course
    })
    return sum
})
const showFinalScoreDialog = ref(false)
const finalScoreForm = ref<VerifiedReq>({})
const handleFinalScore = () => {
    let able=true
    studentAndAppliesAndDocs.value?.applyAndDocs?.forEach(item=>{
        if(item.apply?.status===REVIEWING){
            createMessageDialog('该学生有申请项未打分,请先打分完毕再进行终审')
            able=false
            return
        }
    })
    if(activeSumCourse.value>100){
        createMessageDialog('申请项总分大于100,请修改评分!')
        return
    }
    Object.assign(finalScoreForm.value, {
        id: activeStudentId.value,
        score: 0,
        comment: ''
    })
    arr.value=new Array(rules.value?.length)
    showFinalScoreDialog.value = able
}
const handleFinalScoreCancel = () => {
    Object.assign(finalScoreForm.value, {})
    showFinalScoreDialog.value = false
}
const handleFinalScoreConfirm = async () => {
    finalScoreForm.value.score=sumScore.value
    if(!sumScore.value){
        createMessageDialog('请填写各项成绩')
        return
    }
    if (!activeStudentId.value) {
        createMessageDialog('未找到学生id,请刷新重试')
        Object.assign(finalScoreForm.value, {})
        showFinalScoreDialog.value = false
        return
    }
    if (!finalScoreForm.value.score) finalScoreForm.value.score = 0
    try {
        const student=ref<StudentResp>({})
        Object.assign(student.value,{
            id: finalScoreForm.value.id,
            score: finalScoreForm.value.score,
            comment: finalScoreForm.value.comment,
            verified: VERIFIED
        })
        const newStudents=students.value?.filter(item=>item.verified===VERIFIED)
        newStudents?.push(student.value)
        newStudents?.sort((a,b)=>{
        if(a.score!==b.score)return b.score!-a.score!
        return b.course!-a.course!
    })

        await submitFinalScoreF(newStudents||[])
    } finally {
        Object.assign(finalScoreForm.value, {})
        showFinalScoreDialog.value = false
    }
    createElNotificationSuccess('终审评定成功')
}
</script>
<style scoped>
.final-submit-container div {
    display: flex;
    align-items: center;
}
.score-container {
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

.title-item {
    padding-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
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

.doc-name:hover {
    color: var(--name-hover-color);
    cursor: pointer;
}
</style>
