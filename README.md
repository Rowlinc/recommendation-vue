## 技术栈
Element-Plus 2.11
Vue 3.5
TypeScript 
TailwindCSS 3.4
axios
vue-query 5



1. 路由懒加载加快首屏渲染速度
2. proxy配置前后端代理
3. 将store转为vue-query进行缓存,登录用户信息仍存储于localstorage,退出时清空,网络请求的数据存在vue-query中,通过新鲜时间+数据更改信息控制获取
4. async异步方法发送请求,防止阻塞主线程: js本身是单线程,若发送同步请求,浏览器在请求的过程中js是被阻塞的状态,大大影响性能
5. 引入tailwindcss,减小样式体积并规范css代码
6. 引入elementplus组件库,规范化组件样式
7. 使用vite进行构建,提高开发效率,首屏加载速度
8. 使用typescript代替js开发,提前识别错误信息,规范和纠正代码