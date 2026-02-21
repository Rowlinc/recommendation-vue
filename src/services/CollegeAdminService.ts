import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
    type RuleForShowDTO,
    type TreeNode,
    type UserBasicMessageDTO,
    type InsertNodeDTO,
    type InsertRuleDTO,
    type BroadAndMajors,
    type BroadAndTeachers,
    type ChangeTeacherDTO,
    type BroadAndRulesAndNodes,
    type StudentResp,
    type StudentForShowDTO,
    type NodeForShowDTO,
    type ApplyScoreDTO,
    type AdminReq,
} from '@/types'
import { useDelete, useGet, usePost, usePut } from '@/axios'
import { queryCacheName } from '@/tanstackQuery/Const'
import { toValue, type MaybeRefOrGetter } from 'vue'

const addPreUrlCollegeAdm = (url: string) => `college-admins/${url}`

export class CollegeAdminService {
    //获取学院的所有大类和专业
    static listBroadsAndMajors = () => {
        return useQuery({
            queryKey: [queryCacheName.college.broadsAndMajors],
            queryFn: () => useGet<BroadAndMajors[]>(addPreUrlCollegeAdm('list-broads-majors')),
            placeholderData: []
        })
    }

    //获取学院所有大类和对应导员的信息
    static listBroadsAndTeachers = (collegeId: string) => {
        return useQuery({
            queryKey: [queryCacheName.broad.broadsAndTeachers, collegeId],
            queryFn: () => useGet<BroadAndTeachers[]>(addPreUrlCollegeAdm('list-broads-teachers'))
        })
    }

    //获取学院所有大类及其对应分数规则和指标点树
    static listAllBroadsAndRulesAndNodes = () => {
        return useQuery({
            queryKey: [queryCacheName.college.broadsAndRulesAndNodes],
            queryFn: () =>
                useGet<BroadAndRulesAndNodes[]>(
                    addPreUrlCollegeAdm('list-all-broads-rules-nodes')
                )
        })
    }

    //根据账号查询用户基本信息
    static getUserMessage = async (account: string) => {
        return await useGet<UserBasicMessageDTO>(addPreUrlCollegeAdm(`find-user-message/${account}`))
    }

    //给大类添加指标点
    static addNode = () => {
        //保证useQueryClient的调用在最顶层,如果直接写下去那其实是写在箭头函数中的
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertNode: InsertNodeDTO) =>
                usePost(addPreUrlCollegeAdm('add-node'), insertNode),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndRulesAndNodes] })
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
    static addRules = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertRules: InsertRuleDTO[]) =>
                usePost(addPreUrlCollegeAdm('add-rules'), insertRules),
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
    static addBroad = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (name:string) =>
                usePost(addPreUrlCollegeAdm(`add-broad/${name}`)),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //修改某个大类的名称
    static changeBroad = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (changeBroad:{id:string,name:string}) =>
                usePut(addPreUrlCollegeAdm(`change-broad-name/${changeBroad.id}/${changeBroad.name}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //修改某个专业的名称
    static changeMajor = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (changeMajor:{id:string,name:string}) =>
                usePut(addPreUrlCollegeAdm(`change-major-name/${changeMajor.id}/${changeMajor.name}`)),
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
    static addMajor = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (insertMajor: {name:string,broadId:string}) =>
                usePost(addPreUrlCollegeAdm(`add-major/${insertMajor.broadId}/${insertMajor.name}`)),
            onSuccess: () => qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndMajors] })
        })
    }

    //给大类添加一个导员
    static addTeacher = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (newTeacher:{broadId:string,newTeacher:AdminReq}) =>
                usePost(addPreUrlCollegeAdm(`add-teacher/${newTeacher.broadId}`), newTeacher.newTeacher),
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
                qc.refetchQueries({ queryKey: [queryCacheName.broad.broadsAndTeachers] })
        })
    }

    //删除一个导员管辖某个大类的权限
    static deleteTeacherPermission = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (deleteTeacherPermission: {teacherId:string,broadId:string}) =>
                useDelete(addPreUrlCollegeAdm(`delete-teacher-permission/${deleteTeacherPermission.teacherId}/${deleteTeacherPermission.broadId}`)),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.broad.broadsAndTeachers] })
        })
    }

    //修改一个导员的信息
    static changeTeacherMessage = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (changeTeacherDTO: ChangeTeacherDTO) =>
                usePut(addPreUrlCollegeAdm('change-teacher-message'), changeTeacherDTO),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.broad.broadsAndTeachers] })
        })
    }

    //重置用户密码
    static resetPassword = () => {
        return useMutation({
            mutationFn: (account: string) =>
                usePut(addPreUrlCollegeAdm(`reset-user-password/${account}`))
        })
    }

    //获取某个专业下所有的学生信息
    static listAllStudentsInMajor = (majorId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.major.studentsInMajor, toValue(majorId)],
            queryFn: () =>
                useGet<StudentResp[]>(addPreUrlCollegeAdm(`list-students-in-major/${toValue(majorId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //根据大类id获取指标点树
    static listNodesInBroad = (broadId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.broad.nodesInBroad, toValue(broadId)],
            queryFn: () => useGet<TreeNode[]>(addPreUrlCollegeAdm(`list-all-nodes/${toValue(broadId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }

    //获取某个学生和他的申请和材料
    static getStudentAndAppliesAndDocs = (
        studentId: MaybeRefOrGetter<string>,
        enabled: boolean
    ) => {
        return useQuery({
            queryKey: [queryCacheName.student.studentAndAppliesAndDocs, toValue(studentId)],
            queryFn: () =>
                useGet<StudentForShowDTO>(
                    addPreUrlCollegeAdm(`find-student-applies/${toValue(studentId)}`)
                ),
            placeholderData: {},
            enabled:enabled
        })
    }

    //修改指标点
    static changeNode = () => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (nodeForShowDTO: NodeForShowDTO) =>
                usePost(addPreUrlCollegeAdm('change-node'), nodeForShowDTO),
            onSuccess: () =>
                qc.refetchQueries({ queryKey: [queryCacheName.college.broadsAndRulesAndNodes] })
        })
    }

    //修改申请审核状态
    static changeApplyStatus = (studentId: string) => {
        const qc = useQueryClient()
        return useMutation({
            mutationFn: (applyId: string) =>
                usePost(addPreUrlCollegeAdm(`change-apply-status/${applyId}`)),
            onSuccess: () =>
                qc.refetchQueries({
                    queryKey: [queryCacheName.student.studentAndAppliesAndDocs, studentId]
                })
        })
    }

    //给申请打分
    static submitApply = (studentId:MaybeRefOrGetter<string>) => {
        const qc=useQueryClient()
        return useMutation({
            mutationFn: (applyScoreDTO: ApplyScoreDTO) =>
                usePost(addPreUrlCollegeAdm('submit-apply'), applyScoreDTO),
            onSuccess: ()=>qc.refetchQueries({queryKey:[queryCacheName.student.studentAndAppliesAndDocs,toValue(studentId)]})
        })
    }

    //修改终审状态
    static changeVerified = (studentId:MaybeRefOrGetter<string>) => {
        const qc=useQueryClient()
        return useMutation({
            mutationFn: () =>
                usePost(addPreUrlCollegeAdm(`change-verified/${toValue(studentId)}`)),
            onSuccess: ()=>qc.refetchQueries({queryKey:[queryCacheName.student.student,toValue(studentId)]})
        })
    }

    //进行终审裁定
    static submitFinalScore = (studentId:MaybeRefOrGetter<string>) => {
        const qc=useQueryClient()
        return useMutation({
            mutationFn: (studentResps:StudentResp[]) =>
                usePost(addPreUrlCollegeAdm('submit-final-score'), studentResps),
            onSuccess: ()=>qc.refetchQueries({queryKey:[queryCacheName.student.student,toValue(studentId)]})
        })
    }

    //查询大类的分数规则
    static findRules = (broadId: MaybeRefOrGetter<string>, enabled: boolean) => {
        return useQuery({
            queryKey: [queryCacheName.broad.rulesInBroad, toValue(broadId)],
            queryFn: () => useGet<RuleForShowDTO[]>(addPreUrlCollegeAdm(`find-rules-of-broad/${toValue(broadId)}`)),
            placeholderData: [],
            enabled: enabled
        })
    }
}
