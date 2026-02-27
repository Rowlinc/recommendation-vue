<template>
    <MoveableButton>
        <template #content>
            <div>
                <el-input v-model="word" placeholder="请输入问题" class="mb-3" />
                <div class="flex justify-center">
                    <el-button type="primary" @click="askAI">
                        {{ !loadingR ? '确定' : '思考中' }}
                    </el-button>
                </div>
                <div v-if="showAnswer"><p>
                    {{ answer }}
                </p></div>
            </div>
            <!-- <el-dialog v-model="showAnswer">
                <div>{{ answer }}</div>
            </el-dialog> -->
        </template>
    </MoveableButton>
</template>
<script setup lang="ts">
import MoveableButton from '@/components/moveable/MoveableButton.vue'
import { CommonService } from '@/services/CommonService'
import { ref } from 'vue'
const word = ref('')
const answer = ref('')
const showAnswer = ref(false)
const loadingR = ref(false)
const askAI = async () => {
    loadingR.value = true
    try {
        answer.value = await CommonService.aiAnswer(word.value)
    } finally {
        loadingR.value = false
    }

    showAnswer.value = true
}
</script>
