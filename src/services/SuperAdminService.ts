import { useDelete, useGet, usePost, usePut } from '@/axios'
import type { CollegeAndAdmin,InsertCollegeAdminDTO,InsertCollegeDTO,CollegeForShowDTO } from '@/types'
import {useMutation, useQuery, useQueryClient} from '@tanstack/vue-query'
import {queryCacheName} from '@/tanstackQuery/Const'

//只有用反引号才是模板字符串,单引号的话就是单纯的字符串
const addPreUrl = (url: string) => `super-admins/${url}`

export class SuperAdminService {

    //获取所有的学院和管理员
    static getAllCollegesAndAdminsService (){
        return useQuery({
                queryKey: ['colleges_admins'],
                queryFn: () =>useGet<CollegeAndAdmin[]>(addPreUrl('select-all-college')),
                placeholderData:[],
        })
    }

    //给学院添加一个管理员
    static insertAdmin = ()=>{
        const qc=useQueryClient()
        return useMutation({
            mutationFn: (admin: InsertCollegeAdminDTO)=>usePost(addPreUrl('insert-admin-to-college'),admin),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegeAndAdmins]})
        })
    }

    //删除某个管理员
    static deleteAdmin = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (adminId: string)=>useDelete(addPreUrl(`delete-college-admin/${adminId}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegeAndAdmins]})
        })
    }

    //重置某个管理员的密码
    static resetAdminPassword = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (adminId: string)=>usePut(addPreUrl(`reset-admin-password/${adminId}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegeAndAdmins]})
        })
    }

    //添加学院
    static insertCollege = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (collegeName: InsertCollegeDTO)=>usePost(addPreUrl('insert-college'),collegeName),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegeAndAdmins,queryCacheName.college.collegeAndMajors]})
        })
    }

    //删除学院
    static deleteCollege = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (collegeId: string)=>useDelete(addPreUrl(`delete-college/${collegeId}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegeAndAdmins,queryCacheName.college.collegeAndMajors]})
        })
    }

    //修改学院
    static changeCollege = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (collegeChangeMessage: CollegeForShowDTO)=>usePut(addPreUrl('change-college-name'),collegeChangeMessage),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegeAndAdmins,queryCacheName.college.collegeAndMajors]})
        })
    }
}
