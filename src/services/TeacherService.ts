import { useGet, usePost } from '@/axios'
import { queryCacheName } from '@/tanstackQuery/Const'
import type {
    StudentForShowDTO,
    ApplyScoreDTO,
    BroadAndMajors,
    StudentResp,
    TreeNode,
    RuleForShowDTO
} from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { toValue, type MaybeRefOrGetter } from 'vue'

const addPreUrlTeacher = (url: string) => `teachers/${url}`

export class TeacherService {
    //查询所有管辖大类和大类的专业
    static listBroadsAndMajors = (teacherId: MaybeRefOrGetter<string>, enabled: boolean) => {
        console.log(1)
        return useQuery({
            queryKey: [queryCacheName.teacher.broadsAndMajors, teacherId],
            queryFn: () => useGet<BroadAndMajors[]>(addPreUrlTeacher('list-broads-majors')),
            placeholderData: [],
            enabled: enabled
        })
    }

    //获取某个专业下所有的学生信息
    static listAllStudentsInMajor = (majorId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.major.studentsInMajor, majorId],
            queryFn: () =>
                useGet<StudentResp[]>(
                    addPreUrlTeacher(`list-students-in-major/${toValue(majorId)}`)
                ),
            placeholderData: [],
            enabled: enabled
        })
    }

    //根据大类id获取指标点树
    static listNodesInBroad = (broadId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.broad.nodesInBroad, toValue(broadId)],
            queryFn: () =>
                useGet<TreeNode[]>(addPreUrlTeacher(`list-all-nodes/${toValue(broadId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //获取某个学生和他所有的申请和材料
    static findStudentAndAppliesAndDocs = (
        studentId: MaybeRefOrGetter<string>,
        enabled: boolean
    ) => {
        return useQuery({
            queryKey: [queryCacheName.student.studentAndAppliesAndDocs, toValue(studentId)],
            queryFn: () =>
                useGet<StudentForShowDTO>(
                    addPreUrlTeacher(`find-student-applies-docs/${toValue(studentId)}`)
                ),
            placeholderData: {},
            enabled: enabled
        })
    }

    //查询大类的分数规则
    static listRules = (broadId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.broad.rulesInBroad, toValue(broadId)],
            queryFn: () =>
                useGet<RuleForShowDTO[]>(addPreUrlTeacher(`list-rules/${toValue(broadId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //修改审核状态
    static changeStatus = (studentId: MaybeRefOrGetter<string>) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (applyId: string) =>
                usePost(addPreUrlTeacher(`change-apply-status/${applyId}`)),
            onSuccess: () =>
                qc.refetchQueries({
                    queryKey: [queryCacheName.student.studentAndAppliesAndDocs, toValue(studentId)]
                })
        })
    }

    //给申请打分
    static submitApply = (studentId: MaybeRefOrGetter<string>) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (applyScoreDTO: ApplyScoreDTO) =>
                usePost(addPreUrlTeacher('submit-apply'), applyScoreDTO),
            onSuccess: () =>
                qc.refetchQueries({
                    queryKey: [queryCacheName.student.studentAndAppliesAndDocs, toValue(studentId)]
                })
        })
    }

    //修改终审状态
    static changeVerified = (studentId: MaybeRefOrGetter<string>) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (studentId: string) =>
                usePost(addPreUrlTeacher(`change-verified/${studentId}`)),
            onSuccess: () =>
                qc.refetchQueries({
                    queryKey: [queryCacheName.student.student, toValue(studentId)]
                })
        })
    }

    //进行终审裁定
    static submitFinalScore = (studentId: MaybeRefOrGetter<string>) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (studentResps: StudentResp[]) =>
                usePost(addPreUrlTeacher('submit-final-score'), studentResps),
            onSuccess: () =>
                qc.refetchQueries({
                    queryKey: [queryCacheName.student.student, toValue(studentId)]
                })
        })
    }
}
