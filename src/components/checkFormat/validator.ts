/**
 * 表单验证工具函数
 * 严格匹配后端DTO参数规范
 */

import { ref } from 'vue'
import { type CheckResult } from './checkType.ts'
export const validator = {
    // 账号验证：4位年份（2000-2099）+6位数字
    checkAccount: (account: string | undefined) => {
        const result = ref<CheckResult>({ is_pass: false })
        if (!account) {
            result.value.is_pass = false
            result.value.error_message = '账号不能为空!'
            return result
        }
        const reg = /^(20[0-9]{2})\d{6}$/
        result.value.is_pass = reg.test(account)
        if (!result.value.is_pass)
            result.value.error_message = '账号格式错误,需要4位年份（2000-2099）+6位数字'
        return result
    },
    // 密码验证：8-16位，含大小写字母和数字，无特殊字符
    checkPassword: (password: string | undefined) => {
        const result = ref<CheckResult>({ is_pass: false })
        if (!password) {
            result.value.is_pass = false
            result.value.error_message = '密码不能为空!'
            return result
        }
        const reg = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,16}$/
        result.value.is_pass = reg.test(password)
        if (!result.value.is_pass)
            result.value.error_message =
                '密码格式错误,需要密码验证：8-16位，含大小写字母和数字，无特殊字符'
        return result
    },
    // 成绩验证：0-100，最多两位小数
    checkCourse: (course: number | undefined) => {
        const result = ref<CheckResult>({ is_pass: false })
        if (!course) {
            result.value.is_pass = false
            result.value.error_message = '成绩不能为0!'
            return result
        }
        const reg = /^((100)|(100\.0{1,2})|([1-9]?\d(\.\d{1,2})?))$/
        result.value.is_pass = reg.test(course.toString())
        if (!result.value.is_pass) result.value.error_message = '成绩只能为0-100，最多两位小数'
        return result
    },
    // 手机号验证：11位有效号码（13-19开头）
    checkPhone: (phone: string | undefined) => {
        const result = ref<CheckResult>({ is_pass: false })
        if (!phone) {
            result.value.is_pass = false
            result.value.error_message = '电话不能为空!'
            return result
        }
        const reg = /^1[3-9]\d{9}$/
        result.value.is_pass = reg.test(phone)
        if (!result.value.is_pass)
            result.value.error_message = '请输入有效电话号(11位有效号码（13-19开头）)'
        return result
    },
    // 名字长度不能超过限定字符个数
    checkName: (name: string | undefined, expectedLength: number) => {
        const result = ref<CheckResult>({ is_pass: false })
        if (!name) {
            result.value.is_pass = false
            result.value.error_message = '名字不能为空!'
            return result
        }
        result.value.is_pass = name.length <= expectedLength
        if (!result.value.is_pass)
            result.value.error_message = `名字长度不能超过${expectedLength}字符`
        return result
    }
}
