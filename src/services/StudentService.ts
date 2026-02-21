import axios, { useGet, usePost, useDelete } from '@/axios'
import { queryCacheName } from '@/tanstackQuery/Const'
import type { HistoryForShowDTO, RootNodeDTO, TreeNode, DocForShowDTO, Progress } from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { ref, toValue, type MaybeRefOrGetter } from 'vue'
import { FILE_KEY_NAME, FILE_MAX_SIZE } from './Const'
import { createProgressNotification } from '@/components/progress'

const addPreUrlStu = (url: string) => `students/${url}`

export class StudentService {
    //获取所有的根指标点和一级指标点下的所有申请
    static getRootNodesAndApplies = () => {
        return useQuery({
            queryKey: [queryCacheName.student.rootNodesAndApplies],
            queryFn: () => useGet<RootNodeDTO[]>(addPreUrlStu('list-roots-and-applies')),
            placeholderData: []
        })
    }

    //获取某个根指标点下的所有子指标点
    static listSonNodes = (rootId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.student.sonNodes, rootId],
            queryFn: () => useGet<TreeNode>(addPreUrlStu(`list-all-son-nodes/${toValue(rootId)}`)),
            placeholderData: {},
            enabled:enabled
        })
    }

    //获取某个申请的所有打分记录
    static getScoreHistory = (applyId: MaybeRefOrGetter<string>, enabled?: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.student.applyScoreHistories, applyId],
            queryFn: () =>
                useGet<HistoryForShowDTO[]>(
                    addPreUrlStu(`list-apply-score-histories/${toValue(applyId)}`)
                ),
            placeholderData: [],
            enabled:enabled
        })
    }

    //获取某项申请下的所有材料
    static listDocsOfApply = (applyId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.student.docs, toValue(applyId)],
            queryFn: () => useGet<DocForShowDTO[]>(addPreUrlStu(`list-docs-of-apply/${toValue(applyId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //添加一项申请
    static addApply = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (nodeId: string) => usePost(addPreUrlStu(`add-apply/${nodeId}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.student.rootNodesAndApplies] })
        })
    }

    //删除一项申请
    static deleteApply = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (applyId: string) => useDelete(addPreUrlStu(`delete-apply/${applyId}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.student.rootNodesAndApplies] })
        })
    }

    //添加一项佐证材料(将存在FormData数据中的File类型文件上传并显示上传进度)
    static uploadDoc = async (applyId: string, fileForm: FormData) => {
        const uploadFile = fileForm.get(FILE_KEY_NAME)
        if (!uploadFile) {
            throw new Error('未找到文件字段!')
        }
        if (!(uploadFile instanceof File)) {
            throw new Error('不是有效的文件类型!')
        }
        if (uploadFile.size <= 0) {
            throw new Error('请勿上传空文件!')
        }
        if (uploadFile.size >= FILE_MAX_SIZE) {
            throw new Error(`文件过大不允许上传,请上传小于${FILE_MAX_SIZE / 1024 / 1024}MB的文件!`)
        }
        if (!uploadFile.name) {
            throw new Error('缺少文件名!')
        }
        const progressR = ref<{ progress: Progress }>({
            progress: {
                percentage: 0,
                title: uploadFile.name,
                rate: 0,
                total: 0,
                loaded: 0
            }
        })
        createProgressNotification(progressR.value)

        const response = await axios.post(addPreUrlStu(`add-doc/${applyId}`), fileForm, {
            onUploadProgress(ProgressEvent) {
                if (!ProgressEvent) return
                progressR.value.progress.percentage = ProgressEvent.progress || 0
                progressR.value.progress.rate = ProgressEvent.rate || 0
                progressR.value.progress.loaded = ProgressEvent.loaded || 0
                progressR.value.progress.total = ProgressEvent.total || 0
            }
        })
        return response.data.data
    }

    //删除某项材料
    static deleteDoc = (applyId: MaybeRefOrGetter<string>) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (fileId: string) => useDelete(addPreUrlStu(`delete-doc/${fileId}`)),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.student.docs, toValue(applyId)] })
        })
    }
}
