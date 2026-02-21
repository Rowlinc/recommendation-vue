import { useDelete, useGet, usePost, usePut } from '@/axios'
import type { AdminReq, CollegeAndAdmin } from '@/types'
import {useMutation, useQuery, useQueryClient} from '@tanstack/vue-query'
import {queryCacheName} from '@/tanstackQuery/Const'

//只有用反引号才是模板字符串,单引号的话就是单纯的字符串
const addPreUrl = (url: string) => `super-admins/${url}`

export class SuperAdminService {

    //获取所有的学院和管理员
    static getAllCollegesAndAdminsService (){
        return useQuery({
                queryKey: [queryCacheName.college.collegesAndAdmins],
                queryFn: () =>useGet<CollegeAndAdmin[]>(addPreUrl('list-all-colleges-and-admins')),
                placeholderData:[],
        })
    }

    //给学院添加一个管理员
    static addAdmin = ()=>{
        const qc=useQueryClient()
        return useMutation({
            mutationFn: (admin: AdminReq)=>usePost(addPreUrl('add-admin'),admin),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegesAndAdmins]})
        })
    }

    //删除某个管理员
    static deleteAdmin = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (adminId: string)=>useDelete(addPreUrl(`delete-college-admin/${adminId}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegesAndAdmins]})
        })
    }

    //重置某个管理员的密码
    static resetAdminPassword = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (adminId: string)=>usePut(addPreUrl(`reset-admin-password/${adminId}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegesAndAdmins]})
        })
    }

    //添加学院
    static addCollege = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (name:string)=>usePost(addPreUrl(`add-college/${name}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegesAndAdmins]})
        })
    }

    //删除学院
    static deleteCollege = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (collegeId: string)=>useDelete(addPreUrl(`delete-college/${collegeId}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegesAndAdmins]})
        })
    }

    //修改学院
    static changeCollege = ()=>{
        const qc=useQueryClient()
        return useMutation ({
            mutationFn: (collegeMessage:{id:string,name:string})=>usePut(addPreUrl(`change-college-name/${collegeMessage.id}/${collegeMessage.name}`)),
            onSuccess: ()=> qc.refetchQueries({ queryKey:[queryCacheName.college.collegesAndAdmins]})
        })
    }
}
