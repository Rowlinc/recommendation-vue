<template>
    <el-radio-group v-model="activeNodeId">
        <el-radio-button
        v-for="node in props.nodes"
        :key="node.id"
        :label="node.name"
        :value="node.id"/>
    </el-radio-group>
    <div v-if="activeNode">
        <div v-if="activeNode.maxCount">限制分数:{{ activeNode.maxCount }}</div>
        <div v-if="activeNode.maxCourse">限制项数:{{ activeNode.maxCourse }}</div>
        <div v-if="activeNode.description">tips:{{ activeNode.description }}</div>
    </div>
    <el-divider/>
    <ItemNode v-if="activeNode?.children?.length" :nodes="activeNode.children" :path="activePath"/>
    <el-button v-if="activeNode?.children?.length===0" @click="showAddApplyDialog=true">提交</el-button>
    <ChangeConfirm
    title='提交申请'
    v-model="showAddApplyDialog"
    :cancel_func="()=>showAddApplyDialog=false"
    :confirm_func="handleAddApplyConfirm"
    @keydown.enter.prevent
    >您要申请的路径为{{ activePath }}</ChangeConfirm>
</template>
<script setup lang="ts">
import ChangeConfirm from '@/components/changeData/ChangeConfirm.vue';
import { createMessageDialog } from '@/components/message';
import { StudentService } from '@/services/StudentService';
import type { TreeNode } from '@/types';
import { computed, ref } from 'vue';

const { mutateAsync:addApplyF }=StudentService.addApply()

const props=defineProps<{ nodes:TreeNode[],path:string}>()
const activeNodeId=ref('')
const activeNode=computed(()=>props.nodes.find(item=>item.id===activeNodeId.value))
const activePath=computed(()=>{
    if(!props.path)return activeNode.value?.name||''
    else if(!activeNode.value?.name)return props.path
    return props.path.concat('-',activeNode.value?.name)
})
const showAddApplyDialog=ref(false)
const handleAddApplyConfirm=async ()=>{
    if(!activeNodeId.value){
        createMessageDialog('获取指标id失败,请刷新重试!')
        showAddApplyDialog.value=false
        return
    }
    try{
        await addApplyF(activeNodeId.value)
    }finally{
        showAddApplyDialog.value=false
    }
    createMessageDialog('添加成功')
}
// const changeNode=()=>{

// }
</script>
