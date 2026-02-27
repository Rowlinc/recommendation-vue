import axios, { useGet, usePost, usePut } from '@/axios'
import router from '@/router'
import { ADMIN, COADMIN, STUDENT, TEACHER } from '@/services/Const'
import { useQuery } from '@tanstack/vue-query'

import { useUserStore } from '@/stores/UserStore'
import type {
    CollegeAndMajors,
    InsertStudentDTO,
    Result,
    StudentResp,
    Token,
    User,
    UserLoginDTO
} from '@/types/index'
import { decodeJwt } from 'jose' // 导入解码函数
import { createElNotificationSuccess } from '@/components/message'
import type { MaybeRefOrGetter } from 'vue'
import { queryCacheName } from '@/tanstackQuery/Const'

// 直接调用解码，提取 token对象
const getObjectTokenFromJWT = (token: string): Token | null => {
    return decodeJwt(token)
}

const userStore = useUserStore()

export class CommonService {
    // 登录方法
    static loginService = async (userLoginDTO: UserLoginDTO) => {
        const resp = await axios.post<Result<User>>('open/login', userLoginDTO)
        const respData = resp.data.data
        const token: string = resp.headers.token
        if (!token) throw '账号或密码错误'
        const role = getObjectTokenFromJWT(token)?.role
        if (!respData || !role) throw '登录失败'
        sessionStorage.setItem('token', token)
        userStore.setUserSessionStorage(respData, role)
        let path = ''
        switch (role) {
            case ADMIN:
                path = '/super-admin'
                break
            case COADMIN:
                path = '/college-admin'
                break
            case STUDENT:
                path = `/student/${respData.id}`
                break
            case TEACHER:
                path = '/teacher'
                break
        }
        router.push(path)
    }

    // 注册方法
    static registerService = async (insertStudentDTO: InsertStudentDTO) => {
        await usePost<Result<object>>('open/register', insertStudentDTO)
        createElNotificationSuccess('注册成功,请登录')
    }

    // 修改自己的密码
    static updateSelfPasswordService = async (newPassword: string) => {
        await usePut(`open/change-self-password/${newPassword}`)
        router.push('/login')
    }

    // 获取所有学院和专业
    static getAllCollegeAndMajorsService = () => {
        return useQuery({
            queryKey: [queryCacheName.college.collegesAndMajors],
            queryFn: () => useGet<CollegeAndMajors[]>('open/list-all-colleges-majors'),
            placeholderData: []
        })
    }

    // 从缓存获取当前登录的角色
    static getRole() {
        return sessionStorage.getItem('role')
    }

    // 获取当前用户信息
    static getSelfUserMessageService() {
        return userStore.userS
    }

    //打开文件
    static openFile = (fileId: string) => {
        const url = `/api/open/open-file/${fileId}`
        window.open(url, '_blank')
    }

    //查看学生终审记录
    static findStudentAllMessage = (
        studentId: MaybeRefOrGetter<string>,
        enabled: boolean
    ) => {
        return useQuery({
            queryKey: [queryCacheName.student.student, studentId],
            queryFn: () => useGet<StudentResp>(`open/find-student-all-message/${studentId}`),
            placeholderData: {},
            enabled: enabled
        })
    }

    static aiAnswer = async (question: string)=>{
        const response=await axios.get(`http://localhost:8083/api/ai-answer/${question}`)
        return response.data
    }
}
