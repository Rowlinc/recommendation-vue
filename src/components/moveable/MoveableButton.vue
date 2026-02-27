<template>
    <!-- 用fixed相对于浏览器定位,然后用两个变量来动态定位 -->
    <div class="movable-btn-container" :style="{ left: x + 'px', top: y + 'px' }">
        <div class="btn-group">
            <!-- 拖拽手柄按钮 -->
            <button class="move-btn" @mousedown="startDrag">拖动</button>
            <button class="open-btn" @click="showContent = !showContent">
                {{ showContent ? '收起 ↑' : '展开 ↓' }}
            </button>
        </div>
        <!-- 内容区（不可触发拖拽） -->
        <div class="content" v-if="showContent">
            <slot name="content"></slot>
        </div>
    </div>
</template>

<script setup lang="ts">
    import { ref } from 'vue'

    const showContent = ref(false)
    const x = ref(0)
    const y = ref(400)

    const startDrag = (e: MouseEvent) => {
        const offsetX = e.clientX - x.value
        const offsetY = e.clientY - y.value

        const onMouseMove = (e: MouseEvent) => {
            // window 的 clientX/Y 始终有效
            x.value = e.clientX - offsetX
            y.value = e.clientY - offsetY
        }

        // 用 window 保证拖拽不中断
        window.addEventListener('mousemove', onMouseMove)
        window.addEventListener(
            'mouseup',
            () => {
                window.removeEventListener('mousemove', onMouseMove)
            },
            { once: true } //最后一个监听器执行完之后自动删除
        )
    }
</script>

<style scoped>
    .movable-btn-container {
        position: fixed;
        display: flex;
        flex-direction: column;
        border: none;
        background: transparent;
        overflow: hidden;
        z-index: 1002;
    }

    .btn-group {
        display: flex;
    }

    /* 拖拽手柄 */
    .move-btn {
        display: inline-block;
        height: 40px;
        padding: 10px;
        background: #4a6ee0;
        color: white;
        border: none;
        /* transition: background 0.2s; */
    }

    .move-btn:active {
        background: #102c7e;
        cursor: move;
    }

    .open-btn {
        padding: 10px;
        display: inline-block;
        height: 40px;
        display: flex;
        justify-content: center;
        align-items: center;
        border: none;
        cursor: pointer;
        background-color: rgb(130, 161, 222);
    }

    /* 内容区 */
    .content {
        padding: 20px;
        min-width: 200px;
        background-color: rgb(130, 161, 222);
    }
</style>
