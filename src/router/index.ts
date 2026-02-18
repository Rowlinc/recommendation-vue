import { createRouter, createWebHistory } from 'vue-router'
import { CommonService } from '@/services/CommonService'
import * as consty from '@/services/Const'

// 扩展RouteMeta接口,添加roles属性
declare module 'vue-router' {
    interface RouteMeta {
        roles?: string[]
    }
}

const routes = [
    {
        path: '/login',
        name: 'login',
        component: () => import('@/views/login/LoginView.vue')
    },
    {
        path: '/',
        component: () => import('@/views/main/IndexView.vue'),
        meta: { roles: [consty.STUDENT, consty.COADMIN, consty.ADMIN, consty.TEACHER] },
        children: [
            {
                path: 'settings',
                component: () => import('@/views/main/header/UpdatePasswordView.vue')
            },
            {
                path: 'show',
                component: () => import('@/views/main/header/ShowSelfMessage.vue')
            },
            {
                path: 'student',
                name: 'student',
                component: () => import('@/views/main/student/IndexView.vue'),
                meta: { roles: [consty.STUDENT] },
                children: [
                    {
                        path: '', // 默认重定向
                        redirect: '/student/rootNode/apply'
                    },
                    {
                        path: 'rootNode/:rootNodeId?/apply',
                        name: 'student-apply',
                        component: () => import('@/views/main/student/ApplyManagement.vue')
                    },
                    {
                        path: 'rootNode/:rootNodeId?/apply/:applyId/docs',
                        name: 'student-apply-doc',
                        component: () => import('@/views/main/student/DocShow.vue')
                    },
                    {
                        path: 'profile',
                        name: 'student-profile',
                        component: () => import('@/views/main/student/PersonalInfo.vue')
                    }
                ]
            },
            {
                path: 'super-admin',
                name: 'super-admin',
                component: () => import('@/views/main/superAdmin/IndexView.vue'),
                meta: { roles: [consty.ADMIN] }
            },
            {
                path: 'college-admin/:broadId?',
                name: 'college-admin',
                component: () => import('@/views/main/collegeAdmin/IndexView.vue'),
                meta: { roles: [consty.COADMIN] },
                children: [
                    {
                        path: '',
                        redirect: '/college-admin/major'
                    },
                    {
                        path: 'major',
                        name: 'major-management',
                        component: () => import('@/views/main/collegeAdmin/MajorManagement.vue')
                    },
                    {
                        path: 'rule',
                        name: 'rule-management',
                        component: () => import('@/views/main/collegeAdmin/RuleManagement.vue')
                    },
                    {
                        path: 'teacher',
                        name: 'teacher-management',
                        component: () => import('@/views/main/collegeAdmin/TeacherManagement.vue')
                    },
                    {
                        path: 'major/:majorId/student',
                        name: 'student-management',
                        component: () => import('@/views/main/collegeAdmin/StudentManagement.vue')
                    },
                    {
                        path: 'major/:majorId/student/:studentId/apply',
                        name: 'college-admin-student-apply',
                        component: () => import('@/views/main/collegeAdmin/StudentApply.vue')
                    },
                    {
                        path: 'reset',
                        name: 'reset-password',
                        component: () => import('@/views/main/collegeAdmin/ResetPassword.vue')
                    }
                ]
            },
            {
                path: 'teacher/:broadId?',
                name: 'teacher',
                component: () => import('@/views/main/teacher/IndexView.vue'),
                meta: { roles: [consty.TEACHER] },
                children: [
                    {
                        path: '',
                        redirect: '/teacher/major'
                    },
                    {
                        path: 'major',
                        name: 'teacher-major-management',
                        component: () => import('@/views/main/teacher/MajorManagement.vue')
                    },
                    {
                        path: 'major/:majorId/student',
                        name: 'teacher-student-management',
                        component: () => import('@/views/main/teacher/StudentManagement.vue')
                    },
                    {
                        path: 'major/:majorId/student/:studentId/apply',
                        name: 'teacher-student-apply',
                        component: () => import('@/views/main/teacher/StudentApply.vue')
                    },
                ]
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/login'
    }
]

const router = createRouter({
    //import.meta.env.BASE_URL是在vite.config.ts中配置的基础路径,没配置默认是/
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

router.beforeEach((to) => {
    // 排除，没有声明角色权限的路由
    if (!to.meta.roles) {
        return true
    }

    const role = CommonService.getRole() || ''
    const hasPermission = to.meta.roles.includes(role)
    if (hasPermission) {
        return true
    }
    sessionStorage.clear()
    return '/login'
})

export default router
