<template>
    <div class="flex justify-center items-center">
        <!-- submit设置表单提交事件,prevent是阻止默认提交行为 -->
        <el-form class="w-full flex flex-col justify-center items-center">
            <div class="flex justify-between items-center pb-2">
                <!-- 账号输入 -->
                <div class="flex flex-col pb-1 pr-2">
                    <div><label for="regAccount">学生账号</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-input
                            type="text"
                            id="regAccount"
                            class="w-full h-full"
                            :class="{ 'form-input--error': errorsR.account }"
                            v-model.trim="insertStudentDTOR.account"
                            placeholder="示例：2024000001"
                            maxlength="10"
                            @blur="checkAccountF" />
                    </div>
                    <p class="text-red-600 text-sm mt=0" v-if="errorsR.account">
                        {{ errorsR.account }}
                    </p>
                </div>

                <!-- 密码输入 -->
                <div class="flex flex-col pb-1">
                    <div><label for="regPassword">密码</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-input
                            type="text"
                            id="regPassword"
                            class="w-full h-full rounded"
                            :class="{ 'form-input--error': errorsR.password }"
                            v-model="insertStudentDTOR.password"
                            placeholder="8-16位，含大小写字母和数字"
                            @blur="checkPasswordF" />
                    </div>
                    <p class="text-red-600 text-sm mt=0" v-if="errorsR.password">
                        {{ errorsR.password }}
                    </p>
                </div>
            </div>

            <div class="flex justify-between items-center pb-2">
                <!-- 姓名输入 -->
                <div class="flex flex-col pb-1 pr-2">
                    <div><label for="regName">姓名</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-input
                            type="text"
                            id="regName"
                            class="w-full h-full rounded"
                            :class="{ 'form-input--error': errorsR.name }"
                            v-model.trim="insertStudentDTOR.name"
                            placeholder="请输入真实姓名"
                            @blur="checkNameF" />
                    </div>
                    <p class="text-red-600 mt-0" v-if="errorsR.name">{{ errorsR.name }}</p>
                </div>
                <!-- 手机号输入 -->
                <div class="flex flex-col pb-1 pr-2">
                    <div><label for="regPhone">手机号</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-input
                            type="tel"
                            id="regPhone"
                            class="w-full h-full rounded"
                            :class="{ 'form-input--error': errorsR.phone }"
                            v-model.trim="insertStudentDTOR.phone"
                            placeholder="示例：13800138000"
                            maxlength="11"
                            @blur="checkPhoneF" />
                    </div>
                    <p class="text-red-600 mt-0" v-if="errorsR.phone">{{ errorsR.phone }}</p>
                </div>
            </div>

            <div class="flex justify-between items-center pb-2">
                <!-- 学院选择 -->
                <div class="flex flex-col pb-1 pr-2">
                    <div><label class="form-label" for="regCollege">所属学院</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-select
                            id="regCollege"
                            class="w-full h-full rounded"
                            v-model="activeCollegeId"
                            :disabled="!collegesAndMajorListR"
                            :placeholder="!collegesAndMajorListR ? '暂无学院' : '请选择学院'">
                            <el-option
                                v-for="college in collegesAndMajorListR"
                                :key="college.college?.id"
                                :label="college.college?.name"
                                :value="college.college?.id" />
                        </el-select>
                    </div>
                </div>
                <!-- 专业选择 -->
                <div class="flex flex-col pb-1 pr-2">
                    <div><label for="regMajor">所属专业</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-select
                            id="regMajor"
                            class="w-full h-full rounded"
                            :class="{ 'form-input--error': errorsR.stuMajorId }"
                            v-model="insertStudentDTOR.stuMajorId"
                            @change="checkMajorF"
                            :disabled="!majorsR || majorsR.length === 0"
                            :placeholder="
                                !majorsR || majorsR.length === 0 ? '暂无专业' : '请选择专业'
                            ">
                            <el-option
                                v-for="major in majorsR"
                                :label="major.name"
                                :key="major.id"
                                :value="major.id"/>
                        </el-select>
                    </div>
                    <p class="text-red-600 mt-0" v-if="errorsR.stuMajorId">
                        {{ errorsR.stuMajorId }}
                    </p>
                </div>
            </div>

            <div class="flex justify-between items-center pb-2">
                <!-- 加权成绩输入 -->
                <div class="flex flex-col pb=1">
                    <div><label for="regCourse">加权成绩</label></div>
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1">
                        <el-input
                            type="number"
                            id="regCourse"
                            class="w-full h-full rounded"
                            :class="{ 'form-input--error': errorsR.course }"
                            v-model="insertStudentDTOR.course"
                            min="0"
                            max="100"
                            step="0.01"
                            placeholder="0-100，最多两位小数"
                            @blur="checkCourseF" />
                    </div>
                    <p class="text-red-600 mt-0" v-if="errorsR.course">{{ errorsR.course }}</p>
                </div>
                <div class="flex flex-col pb-1 pr-2">
                    <div class="lg:w-[300px] md:w-[200px] sm:w-[100px] h-12 py-1"></div>
                </div>
            </div>

            <!-- 注册按钮 -->
            <el-button
                plain
                :disabled="Object.keys(errorsR).length > 0"
                @click.stop="handleRegister">
                <span v-if="isLoadingR">注册中...</span>
                <span v-else>注册</span>
            </el-button>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { validator } from '@/components/checkFormat/validator'
import type { InsertStudentDTO } from '@/types/index.ts'
import { CommonService } from '@/services/CommonService'

interface ERRORInsertStudentDTO {
    account?: string
    password?: string
    name?: string
    course?: string
    phone?: string
    stuMajorId?: string
}
// 表单状态
const insertStudentDTOR = ref<InsertStudentDTO>({})
const errorsR = ref<ERRORInsertStudentDTO>({})
const {
    data: collegesAndMajorListR,
    isLoading: isLoadingR,
    suspense
} = CommonService.getAllCollegeAndMajorsService()
await suspense()
const activeCollegeId = ref('')

const majorsR = computed(
    () =>
        collegesAndMajorListR.value?.find((item) => item.college?.id === activeCollegeId.value)
            ?.majors
)
watch(majorsR, () => (insertStudentDTOR.value.stuMajorId = ''))

// 验证方法
const checkAccountF = () => {
    const result = validator.checkAccount(insertStudentDTOR.value.account)
    if (result.value.is_pass) delete errorsR.value.account
    else errorsR.value.account = result.value.error_message
}

const checkPasswordF = () => {
    const result = validator.checkPassword(insertStudentDTOR.value.password)
    if (result.value.is_pass) delete errorsR.value.password
    else errorsR.value.password = result.value.error_message
}

const checkNameF = () => {
    const result = validator.checkName(insertStudentDTOR.value.name, 15)
    if (result.value.is_pass) delete errorsR.value.name
    else errorsR.value.name = result.value.error_message
}

const checkCourseF = () => {
    const result = validator.checkCourse(insertStudentDTOR.value.course)
    if (result.value.is_pass) delete errorsR.value.course
    else errorsR.value.course = result.value.error_message
}

const checkPhoneF = () => {
    const result = validator.checkPhone(insertStudentDTOR.value.phone)
    if (result.value.is_pass) delete errorsR.value.phone
    else errorsR.value.phone = result.value.error_message
}

const checkMajorF = () => {
    if (!insertStudentDTOR.value.stuMajorId) errorsR.value.stuMajorId = '请选择所属专业'
    else delete errorsR.value.stuMajorId
}

// 注册处理
const handleRegister = async () => {
    checkAccountF()
    checkPasswordF()
    checkNameF()
    checkCourseF()
    checkPhoneF()
    checkMajorF()
    //有错误不提交
    if (Object.keys(errorsR.value).length > 0) return
    isLoadingR.value = true
    try {
        await CommonService.registerService(insertStudentDTOR.value)
    } finally {
        //清空原本的注册信息
        // insertStudentDTOR.value = initInsertStudentDTOR()
        Object.assign(insertStudentDTOR.value,{})
        isLoadingR.value = false
    }
}
</script>
