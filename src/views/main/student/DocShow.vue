<template>
    <div class="doc-container">
        <div>{{ activeApplyName }}</div>
        <el-divider />
        <!-- 显示文件 -->
        <div>
            <el-card v-for="(doc, index) in docs" :key="index" class="doc-card">
                <el-row>
                    <el-col :span="22">
                        <div @click.stop="openFile(doc.id || '')" class="doc-name">
                            <div>
                                <el-icon><Document /></el-icon>
                            </div>
                            {{ doc.name }}
                        </div>
                    </el-col>
                    <el-col :span="2">
                        <el-button
                            type="danger"
                            circle
                            size="large"
                            @click.stop="handleDocDelete(doc.id || '')">
                            <el-icon><Delete /></el-icon>
                        </el-button>
                    </el-col>
                </el-row>
                <ChangeConfirm
                    title="确定删除该文件吗?"
                    v-model="showDeleteDocDialog"
                    :cancel_func="handleDeleteDocCancel"
                    :confirm_func="handleDeleteDocConfirm"
                    @keydown.prevent />
            </el-card>
        </div>

        <!-- 添加文件 -->
        <el-button circle plain class="add-doc-btn" @click.stop="showUploadDocDialog = true">
            <el-icon><Plus /></el-icon>
        </el-button>
        <ChangeConfirm
            title="文件材料提交"
            v-model="showUploadDocDialog"
            :cancel_func="() => (showUploadDocDialog = false)"
            :confirm_func="handleUploadDocConfirm"
            @keydown.prevent>
            <div class="upload-container">
                <el-upload
                    v-model:file-list="fileList"
                    :limit="1"
                    :on-exceed="() => createMessageDialog('一次仅允许添加一个文件!')"
                    :auto-upload="false"
                    :on-error="() => createMessageDialog('添加失败!请重新添加')"
                    class="simple-upload">
                    <p>tips:点击上传文件,文件大小不得超过{{ FILE_MAX_SIZE / 1024 / 1024 }}MB</p>
                    <p>仅支持上传单个文件</p>
                    <template #trigger>
                        <el-button plain class="upload-doc-btn">
                            <el-icon class="upload-icon"><Plus /></el-icon>
                        </el-button>
                    </template>
                </el-upload>
            </div>
        </ChangeConfirm>
    </div>
</template>
<script setup lang="ts">
import { StudentService } from '@/services/StudentService'
import { ref, computed, toRef } from 'vue'
import { useRoute } from 'vue-router'
import { Delete, Document, Plus } from '@element-plus/icons-vue'
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue'
import type { UploadFile } from 'element-plus'
import { createElNotificationSuccess, createMessageDialog } from '@/components/message'
import { FILE_KEY_NAME, FILE_MAX_SIZE } from '@/services/Const'
import { CommonService } from '@/services/CommonService'

const route = useRoute()
const activeApplyId = toRef(() => route.params.applyId as string)
const { data: rootNodes, suspense: getRootNodes } = StudentService.getRootNodesAndApplies()
await getRootNodes()
const { mutateAsync: deleteDocF } = StudentService.deleteDoc(activeApplyId.value)

const activRootNode = computed(() => {
    if (!route.params.rootNodeId) return {}
    return rootNodes.value?.find((item) => item.rootNodeId === route.params.rootNodeId) || {}
})
const activeApply = computed(() => {
    if (!activRootNode.value?.apply?.length) return {}
    return activRootNode.value.apply.find((item) => item.id === route.params.applyId) || {}
})
const activeApplyName = computed(() => activeApply.value.name || '')
const {
    data: docs,
    suspense: getDocs,
    refetch: reftechGetDocs
} = StudentService.listDocsOfApply(activeApplyId.value, !!activeApplyId.value)
await getDocs()
//*打开文件
const openFile = (fileId: string) => {
    CommonService.openFile(fileId)
}

//*添加文件材料
const showUploadDocDialog = ref(false)
const fileList = ref<UploadFile[]>([])
const handleUploadDocConfirm = async () => {
    if (!activeApplyId.value) {
        createMessageDialog('申请id异常,请刷新重试!')
        fileList.value = []
        showUploadDocDialog.value = false
        return
    }
    if (!fileList.value.length) {
        createMessageDialog('无可提交文件!')
        return
    }
    if (fileList.value.length > 1) {
        createMessageDialog('一次只能提交一个文件!')
        return
    }
    const file = fileList.value[0]?.raw as File
    const fileForm = new FormData()
    fileForm.append(FILE_KEY_NAME, file)
    try {
        await StudentService.uploadDoc(activeApplyId.value, fileForm)
    } finally {
        fileList.value = []
        showUploadDocDialog.value = false
    }
    await reftechGetDocs()
    createElNotificationSuccess('添加成功!')
}

//*删除文件
const showDeleteDocDialog = ref(false)
const activeDocId = ref('')
const handleDocDelete = (docId: string) => {
    activeDocId.value = docId
    showDeleteDocDialog.value = true
}
const handleDeleteDocCancel = () => {
    activeDocId.value = ''
    showDeleteDocDialog.value = false
}
const handleDeleteDocConfirm = async () => {
    if (!activeDocId.value) {
        createMessageDialog('未获取到文件id,请刷新重试')
        activeDocId.value = ''
        showDeleteDocDialog.value = false
    }
    try {
        await deleteDocF(activeDocId.value)
    } finally {
        activeDocId.value = ''
        showDeleteDocDialog.value = false
    }
    createElNotificationSuccess('删除成功')
}
</script>

<style scoped>
.doc-container {
    position: relative;
    padding: 30px;
}
.doc-card {
    padding-left: 20px;
    margin-bottom: 10px;
}

.doc-card div {
    display: flex;
    align-items: center;
}
.doc-name {
    font-size: 18px;
}
.doc-name:hover {
    color: rgb(24, 156, 217);
    cursor: pointer;
}
.add-doc-btn {
    position: fixed;
    right: 60px;
    bottom: 60px;
    width: 60px;
    height: 60px;
    font-size: 24px;
    z-index: 1001;
    box-shadow: var(--add-btn-shadow);
}

.upload-container {
    display: flex;
    justify-content: center;
}
.simple-upload {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

.upload-doc-btn {
    width: 100px;
    height: 100px;
    font-size: 30px;
    border: 1px solid rgb(70, 67, 67);
}

/* 简单美化：圆角、阴影、间距 */
.simple-upload :deep(.el-upload-list) {
    margin-top: 12px;
}

.simple-upload :deep(.el-upload-list__item) {
    border-radius: 6px;
    padding: 8px 12px;
    margin-bottom: 8px;
    border: 1px solid #898a8b;
    transition: all 0.3s;
}

.simple-upload :deep(.el-upload-list__item:hover) {
    border-color: #409eff;
    background-color: #f0f9ff;
    box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
}

/* 美化删除按钮 */
.simple-upload :deep(.el-upload-list__item .el-icon--close) {
    color: #f56c6c;
    font-size: 16px;
}

.simple-upload :deep(.el-upload-list__item .el-icon--close:hover) {
    background-color: #fee;
    border-radius: 50%;
}
</style>
