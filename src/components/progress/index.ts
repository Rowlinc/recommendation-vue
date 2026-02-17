import type { Progress } from '@/types'
import { ElNotification } from 'element-plus'
import { h } from 'vue'
import ProgressShow from './ProgressShow.vue'

export const createProgressNotification = (progress: { progress: Progress }) => {
    return ElNotification({
        title: 'Loading...',
        message: h(ProgressShow, progress),
        duration: 0, //不自动关闭
        position: 'top-right',
        onClose: () => console.trace()
    })
}
