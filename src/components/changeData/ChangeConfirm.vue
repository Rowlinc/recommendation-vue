<template>
    <el-dialog :title="title" width="30%" destroy-on-close>
        <slot></slot>
        <template #footer>
            <el-button @click="props.cancel_func">取消</el-button>
            <el-button
                type="primary"
                @click="props.confirm_func"
                :disabled="props.disabled || false">
                确定
            </el-button>
        </template>
    </el-dialog>
</template>
<script setup lang="ts">
const props = defineProps<{
    title: string
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    cancel_func?: Function
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    confirm_func: Function
    disabled?: boolean
}>()
</script>
