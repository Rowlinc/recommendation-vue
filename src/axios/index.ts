/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Result } from '@/types/index'
import axios from 'axios'

axios.defaults.baseURL = '/api/'

//从sessionStorage(自定义缓存)中获取token(如果没有说明没登录),把获取到的
//注册请求拦截器,包含两个方法参数(成功回调和失败回调)
axios.interceptors.request.use(
    (req) => {
        const auth = sessionStorage.getItem('token')
        // 确保auth和请求头是存在的
        if (auth && req.headers) {
            //ts允许给存在的对象动态添加当前不存在的属性
            req.headers.token = auth
        }
        return req
    },
    (error) => {
        // createMessageDialog(error.message)
        //确保错误可以继续向下传递
        return Promise.reject(error)
    }
)

// 递归实现反序列化为JS对象
const parseObject = (data: any): any => {
    // 1. 处理 null 和 undefined
    if (data == null) {
        return data
    }

    // 2. 处理非对象类型
    if (typeof data !== 'object') {
        return data
    }

    // 3. 处理数组
    if (Array.isArray(data)) {
        return data.map((item) => {
            // 对每个数组元素递归调用
            return item != null ? parseObject(item) : item
        })
    }

    //Record是一个TS工具类型,规定对象泛型,这里就是规定result是一个对象,属性键为字符串类型,属性值类型随意
    const result: Record<string, any> = { ...data }

    // 遍历对象属性
    for (const [key, value] of Object.entries(data)) {
        if (value == null) {
            // result[key] = value
            continue
        }

        // if (Array.isArray(value)) {
        //     // 处理数组
        //     result[key] = value.map((item) => (item != null ? parseObject(item) : item))
        // } else
        if (typeof value === 'object') {
            // 处理嵌套对象
            result[key] = parseObject(value)
        } else if (typeof value === 'string') {
            // 尝试解析 JSON 字符串,尝试将长得像对象或数组的字符串解析出来,解析不出来则保留原来值
            const trimmed = value.trim()
            if (
                (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
                (trimmed.startsWith('[') && trimmed.endsWith(']'))
            ) {
                try {
                    const parsed = JSON.parse(value)
                    result[key] = parseObject(parsed)
                } catch {
                    result[key] = value
                }
            } else {
                result[key] = value
            }
        } else {
            //其他基本类型直接保留原来值
            result[key] = value
        }
    }
}

//注册响应拦截器,包括两个参数(成功回调(需要处理业务异常)和失败回调(系统异常))
axios.interceptors.response.use(
    async (resp) => {
        //处理文件下载的错误情况,responseType === 'blob'用于下载文件,但如果是正常下载文件请求头应当包含content-disposition,如果不包含就是错误信息
        if (resp.config.responseType === 'blob') {
            const contentType = resp.headers['content-type'] || ''
            if (contentType.inclues('application/json') || contentType.inclues('text/')) {
                const text = await resp.data.text()
                return Promise.reject(JSON.parse(text).message)
            }
            return resp
        }
        const result = resp.data
        //2开头响应码表示成功,解析返回的数据
        if (result.code < 300) {
            parseObject(result.data)
            return resp
        }
        //抛出错误信息
        if (result.code >= 300) {
            return Promise.reject(result.message)
        }
        //其他的直接返回响应信息
        return resp
    },
    // 系统异常
    (error) => {
        return Promise.reject(error.message)
    }
)

export const useGet = async <T>(url: string) => {
    const resp = await axios.get<Result<T>>(url)
    return resp.data.data
}

export const usePost = async <T>(url: string, data?: unknown) => {
    const resp = await axios.post<Result<T>>(url, data)
    return resp.data.data
}

export const usePut = async <T>(url: string, data?: unknown) => {
    const resp = await axios.put<Result<T>>(url, data)
    return resp.data.data
}

export const usePatch = async <T>(url: string, data?: unknown) => {
    const resp = await axios.patch<Result<T>>(url, data)
    return resp.data.data
}

//delete如果要传请求体必须用{}包装,与其他的不同,这是因为一般delete不需要请求体
export const useDelete = async <T>(url: string, data?: unknown) => {
    const config = data ? { data } : undefined
    const resp = await axios.delete<Result<T>>(url, config)
    return resp.data.data
}

export default axios
