import { h, render, defineAsyncComponent } from 'vue';
import 'element-plus/es/components/dialog/style/css'


// 创建函数式组件
// 消息提示框,支持自定义title和消息
// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
export const createMessageDialog = (msg: string, title: string='Warning', close: Function=()=>{} ) => {
  const node = h(
    defineAsyncComponent(() => import('./ConfirmMessage.vue')),
    { message: msg, close: close ,title: title}
  )
  render(node, document.body)
}

// 成功消息提示框,应用消息提示框
export const createElNotificationSuccess = (msg: string) => {
  createMessageDialog(msg,'Success')
}
