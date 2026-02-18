import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
    type RuleForShowDTO,
    type TreeNode,
    type BroadMessage,
    type InsertMajorDTO,
    type InsertTeacherDTO,
    type UserBasicMessageDTO,
    type InsertNodeDTO,
    type InsertBroadDTO,
    type InsertRuleDTO,
    type BroadAndMajors,
    type ChangeBroadDTO,
    type ChangeMajorDTO,
    type BroadAndTeachers,
    type TeacherDTO,
    type DeleteTeacherInBroadDTO,
    type ChangeTeacherDTO,
    type BroadAndRulesAndNodes,
    type StudentResp,
    type StudentForShowDTO,
    type NodeForShowDTO,
    type ApplyScoreDTO,
} from '@/types'
import { useDelete, useGet, usePost, usePut } from '@/axios'
import { queryCacheName } from '@/tanstackQuery/Const'
import { toValue, type MaybeRefOrGetter, type Ref } from 'vue'

const addPreUrlCollegeAdm = (url: string) => `college-admins/${url}`

export class CollegeAdminService {
    //获取学院的所有大类和专业
    static getBroadsAndMajors = (collegeId: string) => {
        return useQuery({
            queryKey: [queryCacheName.college.broadsAndMajors, collegeId],
            queryFn: () => useGet<BroadAndMajors[]>(addPreUrlCollegeAdm('list-broads-majors')),
            placeholderData: []
        })
    }

    //获取学院所有大类和对应导员的信息
    static getBroadsAndTeachers = (collegeId: string) => {
        return useQuery({
            queryKey: [queryCacheName.broad.broadsAndTeachers, collegeId],
            queryFn: () => useGet<BroadAndTeachers[]>(addPreUrlCollegeAdm('list-broads-teachers'))
        })
    }

    //获取学院所有导员信息
    static getAllTeachers = () => {
        return useQuery({
            queryKey: [queryCacheName.college.teachersInCollege],
            queryFn: () => useGet<TeacherDTO[]>(addPreUrlCollegeAdm('select-all-teachers'))
        })
    }

    //获取某个大类的分数规则和指标点树
    static getAllMessageByBroadId = (broadId: string) => {
        return useQuery({
            queryKey: [queryCacheName.broad.rulesAndNodes, broadId],
            queryFn: async () => {
                const rule = await useGet<RuleForShowDTO[]>(
                    addPreUrlCollegeAdm(`select-rules/${broadId}`)
                )
                const node = await useGet<TreeNode[]>(
                    addPreUrlCollegeAdm(`select-all-nodes/${broadId}`)
                )
                return { rule, node } as BroadMessage
            },
            placeholderData: {}
        })
    }

    //获取学院所有大类及其对应分数规则和指标点树
    static getAllBroadsAndRulesAndNodes = () => {
        return useQuery({
            queryKey: [queryCacheName.college.broadsAndRulesAndNodes],
            queryFn: () =>
                useGet<BroadAndRulesAndNodes[]>(
                    addPreUrlCollegeAdm('select-all-broads-rules-nodes')
                )
        })
    }

    //根据账号查询用户基本信息
    static getUserMessage = async (account: string) => {
        return await useGet<UserBasicMessageDTO>(addPreUrlCollegeAdm(`select-message/${account}`))
    }

    //给大类添加指标点
    static insertNode = () => {
        //保证useQueryClient的调用在最顶层,如果直接写下去那其实是写在箭头函数中的
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertNode: InsertNodeDTO) =>
                usePost(addPreUrlCollegeAdm('insert-node'), insertNode),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.broad.rulesAndNodes] })
        })
    }

    //删除某个指标点
    static deleteNode = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (nodeId: string) => useDelete(addPreUrlCollegeAdm(`delete-node/${nodeId}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndRulesAndNodes] })
        })
    }

    //给大类添加分数规则
    static insertRules = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertRules: InsertRuleDTO[]) =>
                usePost(addPreUrlCollegeAdm('insert-rule'), insertRules),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndRulesAndNodes] })
        })
    }

    //删除大类分数规则
    static deleteRules = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (broadId: string) =>
                useDelete(addPreUrlCollegeAdm(`delete-rule/${broadId}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndRulesAndNodes] })
        })
    }

    //给学院添加大类
    static insertBroad = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertBroadDTO: InsertBroadDTO) =>
                usePost(addPreUrlCollegeAdm('insert-broad'), insertBroadDTO),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //修改某个大类的名称
    static changeBroad = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (changeBroadDTO: ChangeBroadDTO) =>
                usePost(addPreUrlCollegeAdm('change-broad-name'), changeBroadDTO),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.broadAndStudentOfTeacher] })
        })
    }

    //修改某个专业的名称
    static changeMajor = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (changeMajorDTO: ChangeMajorDTO) =>
                usePost(addPreUrlCollegeAdm('change-major-name'), changeMajorDTO),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //删除某个大类
    static deleteBroad = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (broadId: string) =>
                useDelete(addPreUrlCollegeAdm(`delete-broad/${broadId}`)),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //删除某个专业
    static deleteMajor = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (majorId: string) =>
                useDelete(addPreUrlCollegeAdm(`delete-major/${majorId}`)),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //添加一个专业
    static insertMajor = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertMajor: InsertMajorDTO) =>
                usePost(addPreUrlCollegeAdm('insert-major'), insertMajor),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //给大类添加一个导员
    static insertTeacher = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertTeacher: InsertTeacherDTO) =>
                usePost(addPreUrlCollegeAdm('insert-teacher-to-broad'), insertTeacher),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //删除一个导员
    static deleteTeacher = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (teacherId: string) =>
                useDelete(addPreUrlCollegeAdm(`delete-teacher/${teacherId}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.teachersInCollege] })
        })
    }

    //删除一个导员管辖某个大类的权限
    static deleteTeacherInBroad = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (deleteTeacherInBroadDTO: DeleteTeacherInBroadDTO) =>
                useDelete(addPreUrlCollegeAdm('delete-teacher-in-broad'), deleteTeacherInBroadDTO),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.teachersInBroad] })
        })
    }

    //修改一个导员的信息
    static changeTeacherMessage = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (changeTeacherDTO: ChangeTeacherDTO) =>
                usePut(addPreUrlCollegeAdm('change-teacher'), changeTeacherDTO),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.teachersInBroad] })
        })
    }

    //重置用户密码
    static resetPassword = () => {
        return useMutation({
            mutationFn: (account: string) =>
                usePut(addPreUrlCollegeAdm(`reset-user-password/${account}`))
        })
    }

    //获取某个大类下的所有学生信息
    static getAllStudentsInBroad = (broadId: Ref<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.student.studentsInBroad, broadId],
            queryFn: () =>
                useGet<StudentResp[]>(addPreUrlCollegeAdm(`find-students-in-broad/${broadId.value}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //获取某个专业下所有的学生信息
    static getAllStudentsInMajor = (majorId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.student.studentsInMajor, toValue(majorId)],
            queryFn: () =>
                useGet<StudentResp[]>(addPreUrlCollegeAdm(`find-students-in-major/${toValue(majorId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //根据大类id获取指标点树
    static getNodesInBroad = (broadId: string, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.broad.nodesInBroad, broadId],
            queryFn: () => useGet<TreeNode[]>(addPreUrlCollegeAdm(`select-all-nodes/${broadId}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //根据指标点id和学生id获取申请和申请文件
    // static getApplyAndDocs = (nodeId: string, studentId: string, enabled: boolean) => {
    //     console.log(nodeId)
    //     return useQuery({
    //         queryKey: [queryCacheName.student.applyAndDocs, nodeId, studentId],
    //         queryFn: () =>
    //             useGet<ApplyAndDocs>(addPreUrlCollegeAdm(`find-apply-docs/${nodeId}/${studentId}`)),
    //         placeholderData: {},
    //         enabled: enabled
    //     })
    // }

    //获取某个学生和他的申请和材料
    static getStudentAndAppliesAndDocs = (
        studentIdR: MaybeRefOrGetter,
        enabled: MaybeRefOrGetter
    ) => {
        return useQuery({
            queryKey: [queryCacheName.student.studentAndAppliesAndDocs, studentIdR.value],
            queryFn: () =>
                useGet<StudentForShowDTO>(
                    addPreUrlCollegeAdm(`select-student-apply/${studentIdR.value}`)
                ),
            placeholderData: {},
            enabled
        })
    }

    //修改指标点
    static changeNode = (broadId: string) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (nodeForShowDTO: NodeForShowDTO) =>
                usePost(addPreUrlCollegeAdm('change-node'), nodeForShowDTO),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.broad.rulesAndNodes, broadId] })
        })
    }

    //修改审核状态
    static changeStatus = (studentId: string) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (applyId: string) =>
                usePost(addPreUrlCollegeAdm(`change-status/${applyId}`)),
            onSuccess: () =>
                qc.refetchQueries({
                    queryKey: [queryCacheName.student.studentAndAppliesAndDocs, studentId]
                })
        })
    }

    //打分
    static submitApply = () => {
        // const qc=useQueryClient()
        return useMutation({
            mutationFn: (applyScoreDTO: ApplyScoreDTO) =>
                usePost(addPreUrlCollegeAdm('submit-apply'), applyScoreDTO)
        })
    }

    //修改终审状态
    static changeVerified = () => {
        return useMutation({
            mutationFn: (studentId: string) =>
                usePost(addPreUrlCollegeAdm(`change-verified/${studentId}`))
        })
    }

    //进行终审裁定
    static finalScore = () => {
        return useMutation({
            mutationFn: (studentResps:StudentResp[]) =>
                usePost(addPreUrlCollegeAdm('final-score'), studentResps)
        })
    }

    //查询大类的分数规则
    static findRules = (broadId: MaybeRefOrGetter<string>, enabled: MaybeRefOrGetter<boolean>) => {
        return useQuery({
            queryKey: [queryCacheName.broad.rulesInBroad, broadId],
            queryFn: () => useGet<RuleForShowDTO[]>(addPreUrlCollegeAdm(`select-rules/${broadId}`)),
            placeholderData: [],
            enabled: enabled
        })
    }
}
