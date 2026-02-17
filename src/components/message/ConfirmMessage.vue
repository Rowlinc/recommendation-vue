<template>
  <el-dialog v-model="dialogVisible" :title="props.title" width="30%" @close="close">
    <span>{{ props.message }}</span>
  </el-dialog>
</template>


<script setup lang="ts">
import { ref } from 'vue'
import { render } from 'vue'
import { ElDialog } from 'element-plus'
import 'element-plus/es/components/dialog/style/css'

const dialogVisible = ref(true)

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
const props = defineProps<{ message: string; title?: string; close: Function; }>()
const close = () => {
  props.close()
  render(null, document.body)
}
</script>
