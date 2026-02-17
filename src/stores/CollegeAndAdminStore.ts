import type { CollegeAndAdmin } from '@/types'
import { shallowRef } from 'vue'

const collegeAndAdminS = shallowRef<CollegeAndAdmin[]>()
const clear = () => {
  collegeAndAdminS.value = undefined
}
const store = { collegeAndAdminS, clear }
export const useCollegeAndAdminStore = () => {
  return store
}
