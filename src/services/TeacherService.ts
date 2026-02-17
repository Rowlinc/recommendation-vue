import { useGet, usePut } from "@/axios"
import { queryCacheName } from "@/tanstackQuery/Const"
import type{ StudentForShowDTO, BroadAndStudents, ApplyScoreDTO } from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import type { MaybeRefOrGetter } from "vue"

const addPreUrlTeacher = (url: string) => `teachers/${url}`

export class TeacherService{
    //查询自己管辖的大类和大类的学生
    static getBroadAndStudents = () => {
        return useQuery({
            queryKey: ['broadAndStudentOfTeacher'],
            queryFn: () => useGet<BroadAndStudents[]>(addPreUrlTeacher('select-broad-students')),
            placeholderData: []
        })
    }

    //查询某个学生的申请记录和材料
    static getApplyAndDocsByStudentId = (studentIdR: MaybeRefOrGetter,enabled:MaybeRefOrGetter) =>{
        return useQuery({
            queryKey: ['studentApplyAndDocs',studentIdR.value],
            queryFn: ()=>useGet<StudentForShowDTO>(addPreUrlTeacher(`select-student-apply/${studentIdR.value}`)),
            placeholderData: {},
            enabled
        })
    }

    //给学生的申请打分
    static giveScore = () => {
        const qc= useQueryClient()
        return useMutation({
            mutationFn: (score: ApplyScoreDTO) => usePut(addPreUrlTeacher('give-score'),score),
            onSuccess: () => qc.refetchQueries({queryKey: [queryCacheName.student.studentApplyAndDocs]})
        })
    }
}
