import { useGet, usePost } from "@/axios"
import { queryCacheName } from "@/tanstackQuery/Const"
import type{ StudentForShowDTO, ApplyScoreDTO, BroadAndMajors, StudentResp, TreeNode, RuleForShowDTO } from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import { toValue, type MaybeRefOrGetter } from "vue"

const addPreUrlTeacher = (url: string) => `teachers/${url}`

export class TeacherService{
    // //查询自己管辖的大类和大类的学生
    // static getBroadAndStudents = () => {
    //     return useQuery({
    //         queryKey: ['broadAndStudentOfTeacher'],
    //         queryFn: () => useGet<BroadAndStudents[]>(addPreUrlTeacher('select-broad-students')),
    //         placeholderData: []
    //     })
    // }

    // //查询某个学生的申请记录和材料
    // static getApplyAndDocsByStudentId = (studentIdR: MaybeRefOrGetter,enabled:MaybeRefOrGetter) =>{
    //     return useQuery({
    //         queryKey: ['studentApplyAndDocs',studentIdR.value],
    //         queryFn: ()=>useGet<StudentForShowDTO>(addPreUrlTeacher(`select-student-apply/${studentIdR.value}`)),
    //         placeholderData: {},
    //         enabled
    //     })
    // }

    // //给学生的申请打分
    // static giveScore = () => {
    //     const qc= useQueryClient()
    //     return useMutation({
    //         mutationFn: (score: ApplyScoreDTO) => usePut(addPreUrlTeacher('give-score'),score),
    //         onSuccess: () => qc.refetchQueries({queryKey: [queryCacheName.student.studentApplyAndDocs]})
    //     })
    // }

    //查询所有管辖大类和大类的专业
    static getBroadsAndMajors=(userId: MaybeRefOrGetter<string>,enabled:MaybeRefOrGetter<boolean>)=>{
        return useQuery({
            queryKey: [queryCacheName.teacher.broadsAndMajors,toValue(userId)],
            queryFn: ()=>useGet<BroadAndMajors[]>(addPreUrlTeacher('find-broads-majors')),
            placeholderData: [],
            enabled:enabled
        })
    }

    //获取某个专业下所有的学生信息
        static getAllStudentsInMajor = (majorId: MaybeRefOrGetter<string>, enabled: boolean) => {
            return useQuery({
                queryKey: [queryCacheName.student.studentsInMajor, toValue(majorId)],
                queryFn: () =>
                    useGet<StudentResp[]>(addPreUrlTeacher(`find-students-in-major/${toValue(majorId)}`)),
                placeholderData: [],
                enabled: enabled
            })
    }

    //根据大类id获取指标点树
        static getNodesInBroad = (broadId:MaybeRefOrGetter<string>, enabled: boolean) => {
            return useQuery({
                queryKey: [queryCacheName.broad.nodesInBroad, toValue(broadId)],
                queryFn: () => useGet<TreeNode[]>(addPreUrlTeacher(`find-all-nodes/${toValue(broadId)}`)),
                placeholderData: [],
                enabled: enabled
            })
        }

    //获取某个学生和他所有的申请和材料
        static getStudentAndAppliesAndDocs = (
            studentId: MaybeRefOrGetter<string>,
            enabled: boolean
        ) => {
            return useQuery({
                queryKey: [queryCacheName.student.studentAndAppliesAndDocs, toValue(studentId)],
                queryFn: () =>
                    useGet<StudentForShowDTO>(
                        addPreUrlTeacher(`find-student-apply/${toValue(studentId)}`)
                    ),
                placeholderData: {},
                enabled:enabled
            })
        }

        //查询大类的分数规则
            static findRules = (broadId: MaybeRefOrGetter<string>, enabled: boolean) => {
                return useQuery({
                    queryKey: [queryCacheName.broad.rulesInBroad, toValue(broadId)],
                    queryFn: () => useGet<RuleForShowDTO[]>(addPreUrlTeacher(`find-rules/${toValue(broadId)}`)),
                    placeholderData: [],
                    enabled: enabled
                })
            }

            //修改审核状态
                static changeStatus = (studentId: string) => {
                    const qc = useQueryClient()
                    return useMutation({
                        mutationFn: (applyId: string) =>
                            usePost(addPreUrlTeacher(`change-status/${applyId}`)),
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
                            usePost(addPreUrlTeacher('submit-apply'), applyScoreDTO)
                    })
                }

                //修改终审状态
                static changeVerified = () => {
                    return useMutation({
                        mutationFn: (studentId: string) =>
                            usePost(addPreUrlTeacher(`change-verified/${studentId}`))
                    })
                }

                //进行终审裁定
                static finalScore = () => {
                    return useMutation({
                        mutationFn: (studentResps:StudentResp[]) =>
                            usePost(addPreUrlTeacher('final-score'), studentResps)
                    })
                }
}
