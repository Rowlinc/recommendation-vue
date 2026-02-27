import type { User } from '@/types'
import {shallowRef} from 'vue'

// 从缓存中取出user转化为对象存放到浅响应对象userS中
const u = sessionStorage.getItem('user')
const userS = shallowRef<User>({})
if (u) {
  userS.value = JSON.parse(u);
}

// 更新userS的值
const setUserSessionStorage = (user: User, role: string) => {
  userS.value = user
  sessionStorage.setItem('role', role)
  sessionStorage.setItem('user', JSON.stringify(user))
}
const clear=()=>{
    Object.assign(userS.value,{})
}

// 对象封装userS和setUserSessionStorage,前者是为了让需要从缓存获取这个对象的需求之间通过userS获取而不是每次通过sessionStorage.getItem获取
// 后者是用来修改缓存对象
const store = { userS, setUserSessionStorage,clear }
export const useUserStore = () => {
  return store
}
