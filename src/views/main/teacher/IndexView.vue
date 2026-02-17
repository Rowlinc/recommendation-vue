<template>
    <!-- <div class="teacher-container"> -->
        <el-container class="teacher-container">
            <!-- 侧边栏 - 大类列表 -->
            <el-aside width="280px" class="sidebar">
                <div class="sidebar-header">
                    <h3>大类列表</h3>
                </div>
                <el-menu
                    :default-active="selectedBroadId"
                    class="broad-menu"
                    @select="handleMenuSelect">
                    <el-menu-item
                        v-for="broadItem in broadAndStudentsData"
                        :key="broadItem.broad?.id"
                        :index="broadItem.broad?.id || ''"
                        class="broad-item">
                        <div class="broad-content">
                            <span class="broad-name">
                                {{ broadItem.broad?.name || '未命名大类' }}
                            </span>
                            <el-tag size="small" type="info" class="student-count">
                                {{ broadItem.students?.length || 0 }}人
                            </el-tag>
                        </div>
                    </el-menu-item>
                </el-menu>
            </el-aside>

            <!-- 主内容区域 -->
            <el-main class="main-content">
                <!-- 学生列表 -->
                <div v-if="currentStudents.length > 0" class="student-section">
                    <el-row class="section-header">
                        <el-col :span="12">
                            <h2 class="section-title">{{ currentBroadName }} - 学生列表</h2>
                        </el-col>
                        <el-col :span="12" class="text-right">
                            <el-text type="info">共 {{ currentStudents.length }} 名学生</el-text>
                        </el-col>
                    </el-row>

                    <el-row :gutter="16" class="student-cards">
                        <el-col
                            v-for="student in currentStudents"
                            :key="student.id"
                            :xs="24"
                            :sm="12"
                            :md="8"
                            :lg="6"
                            :xl="6">
                            <el-card class="student-card" shadow="hover">
                                <template #header>
                                    <div class="student-header">
                                        <span class="student-name">{{ student.name }}</span>
                                    </div>
                                </template>

                                <div class="student-info">
                                    <div class="info-item">
                                        <el-icon><User /></el-icon>
                                        <span>学号: {{ student.account }}</span>
                                    </div>
                                    <div class="info-item">
                                        <el-icon><Iphone /></el-icon>
                                        <span>电话: {{ student.phone || '未设置' }}</span>
                                    </div>
                                    <div class="info-item">
                                        <el-icon><Trophy /></el-icon>
                                        <span>加权成绩:</span>
                                        <el-tag
                                            :type="SuccessFilled"
                                            size="small"
                                            class="score-tag">
                                            {{ student.course }}
                                        </el-tag>
                                    </div>
                                </div>

                                <template #footer>
                                    <el-button
                                        type="primary"
                                        plain
                                        @click="viewStudentApplies(student.id || '')"
                                        class="view-btn"
                                        :icon="Document">
                                        查看申请记录
                                    </el-button>
                                </template>
                            </el-card>
                        </el-col>
                    </el-row>
                </div>

                <!-- 空状态 -->
                <div v-else class="empty-state">
                    <el-empty v-if="selectedBroadId" description="该大类暂无学生" :image-size="200">
                        <el-button type="primary" @click="selectedBroadId = ''">
                            返回选择大类
                        </el-button>
                    </el-empty>
                    <el-empty
                        v-else-if="broadAndStudentsData!.length > 0"
                        description="请从左侧选择一个大类"
                        :image-size="200" />
                    <el-empty v-else description="暂无大类数据" :image-size="200" />
                </div>
            </el-main>
        </el-container>

        <!-- 学生申请详情对话框 -->
        <el-dialog
            v-model="showStudentDetail"
            :title="`${selectedStudent?.name} - 申请记录`"
            width="80%"
            :close-on-click-modal="false">
            <div v-if="selectedStudentData" class="apply-list">
                <el-table
                    v-if="
                        selectedStudentData.applyAndDocs &&
                        selectedStudentData.applyAndDocs.length > 0
                    "
                    :data="selectedStudentData.applyAndDocs"
                    style="width: 100%">
                    <el-table-column prop="apply.name" label="申请名称" width="200" />
                    <el-table-column prop="apply.course" label="分数" width="100">
                        <template #default="{ row }">
                            {{ row.apply?.course || '未设置' }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="apply.status" label="审核状态" width="120">
                        <template #default="{ row }">
                            <el-tag :type="warn">
                                {{ row.apply?.status }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="apply.rejectReason" label="驳回原因" min-width="200">
                        <template #default="{ row }">
                            <span v-if="row.apply?.rejectReason" style="color: #f56c6c">
                                {{ row.apply.rejectReason }}
                            </span>
                            <span v-else style="color: #909399">-</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="相关材料" min-width="300">
                        <template #default="{ row }">
                            <div v-if="row.docs && row.docs.length > 0" class="docs-list">
                                <el-tag
                                    v-for="doc in row.docs"
                                    :key="doc.id"
                                    class="doc-tag"
                                    :icon="Document"
                                    @click="viewDocument(doc)"
                                    style="cursor: pointer; margin-right: 8px; margin-bottom: 4px">
                                    {{ doc.name }}
                                </el-tag>
                            </div>
                            <span v-else style="color: #909399">暂无材料</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="120" fixed="right">
                        <template #default="{ row }">
                            <el-button
                                type="primary"
                                size="small"
                                @click="openScoreForm(row.apply?.id, row.apply?.course)">
                                评分
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
                <el-empty v-else description="暂无申请记录" :image-size="100" />
            </div>
            <div v-else class="loading-state">
                <el-skeleton :rows="5" animated />
            </div>
        </el-dialog>

        <!-- 评分表单对话框 -->
        <el-dialog v-model="showScoreForm" title="评分" width="500px" :close-on-click-modal="false">
            <el-form
                ref="scoreFormRef"
                :model="scoreForm"
                :rules="scoreRules"
                label-width="100px"
                @submit.prevent="submitScore">
                <el-form-item label="申请ID" prop="applyId" v-show="false">
                    <el-input v-model="scoreForm.applyId" disabled />
                </el-form-item>

                <el-form-item label="分数" prop="course" required>
                    <el-input-number
                        v-model="scoreForm.course"
                        :min="0"
                        :max="100"
                        :step="0.1"
                        :precision="1"
                        placeholder="请输入分数"
                        style="width: 200px" />
                </el-form-item>

                <el-form-item label="审核意见" prop="suggestion">
                    <el-input
                        v-model="scoreForm.suggestion"
                        type="textarea"
                        :rows="4"
                        placeholder="请输入审核意见（可选）"
                        maxlength="500"
                        show-word-limit />
                </el-form-item>

                <el-form-item>
                    <el-button @click="closeScoreForm">取消</el-button>
                    <el-button
                        type="primary"
                        @click="submitScore"
                        :loading="giveScoreMutation.isPending.value">
                        确认提交
                    </el-button>
                </el-form-item>
            </el-form>
        </el-dialog>
    <!-- </div> -->
</template>

<script setup lang="ts">
import { ref, computed, watch, toRef, warn } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Document, User, Iphone, Trophy, SuccessFilled } from '@element-plus/icons-vue'
import { TeacherService } from '@/services/TeacherService'
import type { ApplyScoreDTO, DocForShowDTO } from '@/types'

// 响应式数据
const selectedBroadId = ref<string>('')
const showStudentDetail = ref(false)
const showScoreForm = ref(false)
const selectedStudentId = ref<string>('')
const currentApplyId = ref<string>('')
const scoreFormRef = ref<FormInstance>()

// 评分表单数据
const scoreForm = ref<ApplyScoreDTO>({
    applyId: '',
    course: undefined,
    suggestion: ''
})

// 表单验证规则
const scoreRules: FormRules = {
    course: [
        { required: true, message: '请输入分数', trigger: 'blur' },
        { type: 'number', min: 0, max: 100, message: '分数必须在0-100之间', trigger: 'blur' }
    ],
    suggestion: [{ max: 500, message: '审核意见不能超过500个字符', trigger: 'blur' }]
}

// 查询大类和学生数据
const { data: broadAndStudentsData } = TeacherService.getBroadAndStudents()

// 计算当前选中的大类
const currentBroad = computed(() => {
    if (!selectedBroadId.value || !broadAndStudentsData.value) return null
    return broadAndStudentsData.value.find((item) => item.broad?.id === selectedBroadId.value)
})

// 计算当前大类的学生
const currentStudents = computed(() => {
    return currentBroad.value?.students || []
})

// 计算当前大类名称
const currentBroadName = computed(() => {
    return currentBroad.value?.broad?.name || '未知大类'
})

// 默认选择第一个大类
watch(
    () => broadAndStudentsData.value,
    (data) => {
        if (data && data.length > 0 && !selectedBroadId.value) {
            selectedBroadId.value = data[0]?.broad?.id || ''
        }
    },
    { immediate: true }
)

// 选择大类
const handleMenuSelect = (index: string) => {
    selectedBroadId.value = index
}

// 查询选中学生的申请数据
const { data: selectedStudentData, refetch: refetchStudentData } =
    TeacherService.getApplyAndDocsByStudentId(
        toRef(() => selectedStudentId.value),
        toRef(() => !!selectedStudentId.value && showStudentDetail.value)
    )

// 计算选中的学生
const selectedStudent = computed(() => {
    if (!selectedStudentId.value || !currentStudents.value) return null
    return currentStudents.value.find((student) => student.id === selectedStudentId.value)
})

// 查看学生申请记录
const viewStudentApplies = (studentId: string) => {
    selectedStudentId.value = studentId
    refetchStudentData()
    showStudentDetail.value = true
}

// 打开评分表单
const openScoreForm = (applyId?: string, currentCourse?: number) => {
    if (applyId) {
        currentApplyId.value = applyId
        scoreForm.value = {
            applyId,
            course: currentCourse,
            suggestion: ''
        }
        showScoreForm.value = true
    }
}

// 关闭评分表单
const closeScoreForm = () => {
    showScoreForm.value = false
    currentApplyId.value = ''
    scoreForm.value = {
        applyId: '',
        course: undefined,
        suggestion: ''
    }
    if (scoreFormRef.value) {
        scoreFormRef.value.clearValidate()
    }
}

// 提交评分
const giveScoreMutation = TeacherService.giveScore()

const submitScore = () => {
    if (!scoreFormRef.value) return

    scoreFormRef.value.validate((valid) => {
        if (valid) {
            ElMessageBox.confirm('确认要提交评分吗？', '提示', {
                confirmButtonText: '确认',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                giveScoreMutation.mutate(
                    { ...scoreForm.value },
                    {
                        onSuccess: () => {
                            ElMessage.success('评分成功！')
                            closeScoreForm()
                            // 重新获取学生数据
                            if (selectedStudentId.value) {
                                refetchStudentData()
                            }
                        },
                        onError: (error) => {
                            ElMessage.error(`评分失败: ${error.message}`)
                        }
                    }
                )
            })
        }
    })
}

const viewDocument = (doc: DocForShowDTO) => {
    if (doc.path) {
        window.open(doc.path, '_blank')
    } else {
        ElMessage.warning('文件路径不存在')
    }
}
</script>

<style scoped>
.teacher-container {
    height: 80vh;
    background: #f5f7fa;
}

.sidebar {
    background: white;
    border-right: 1px solid #e6e6e6;
    height: 100vh;
    overflow-y: auto;
}

.sidebar-header {
    padding: 20px 16px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    margin-bottom: 8px;
}

.sidebar-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
}

.broad-menu {
    border-right: none;
}

.broad-item {
    height: 60px;
    display: flex;
    align-items: center;
    padding: 0 16px;
}

.broad-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.broad-name {
    font-size: 14px;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.student-count {
    margin-left: 8px;
    font-size: 12px;
}

.main-content {
    padding: 20px;
    height: 100vh;
    overflow-y: auto;
    background: #f5f7fa;
}

.section-header {
    margin-bottom: 20px;
    padding: 0 4px;
}

.section-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #303133;
}

.text-right {
    text-align: right;
    display: flex;
    align-items: center;
    justify-content: flex-end;
}

.student-cards {
    margin-top: 12px;
}

.student-card {
    margin-bottom: 16px;
    transition: all 0.3s ease;
    border-radius: 8px;
}

.student-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1) !important;
}

.student-header {
    display: flex;
    align-items: center;
    gap: 12px;
}

.student-name {
    font-weight: 600;
    font-size: 16px;
    color: #303133;
}

.student-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 16px 0;
}

.info-item {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #606266;
    font-size: 14px;
}

.info-item .el-icon {
    color: #909399;
    width: 20px;
}

.score-tag {
    margin-left: 8px;
    min-width: 60px;
    text-align: center;
}

.view-btn {
    width: 100%;
}

.empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}

.empty-state :deep(.el-empty) {
    padding: 40px 0;
}

.docs-list {
    display: flex;
    flex-wrap: wrap;
    margin-top: 4px;
}

.doc-tag {
    transition: all 0.3s ease;
}

.doc-tag:hover {
    transform: scale(1.05);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.loading-state {
    padding: 40px 0;
}

/* 响应式调整 */
@media (max-width: 768px) {
    .sidebar {
        width: 100% !important;
    }

    .main-content {
        padding: 12px;
    }

    .section-title {
        font-size: 18px;
    }
}
</style>
