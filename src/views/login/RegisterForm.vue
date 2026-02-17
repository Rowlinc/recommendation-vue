<template>
    <div class="register-form-container">
        <!-- submit设置表单提交事件,prevent是阻止默认提交行为 -->
        <form class="register-form" @submit.prevent="handleRegister">
            <!-- 账号输入 -->
            <div class="form-group">
                <label class="form-label" for="regAccount">学生账号</label>
                <input
                    type="text"
                    id="regAccount"
                    class="form-input"
                    :class="{ 'form-input--error': errorsR.account }"
                    v-model.trim="insertStudentDTOR.account"
                    placeholder="示例：2024000001"
                    maxlength="10"
                    @blur="checkAccountF" />
                <p class="error-text" v-if="errorsR.account">{{ errorsR.account }}</p>
            </div>

            <!-- 密码输入 -->
            <div class="form-group">
                <label class="form-label" for="regPassword">密码</label>
                <input
                    :type="showPwdR ? 'text' : 'password'"
                    id="regPassword"
                    class="form-input"
                    :class="{ 'form-input--error': errorsR.password }"
                    v-model="insertStudentDTOR.password"
                    placeholder="8-16位，含大小写字母和数字"
                    @blur="checkPasswordF" />
                <div class="password-icon" @click="showPwdR = !showPwdR">
                    <Icon :icon="showPwdR ? 'mdi:eye-off' : 'mdi:eye'" />
                </div>
                <p class="error-text" v-if="errorsR.password">{{ errorsR.password }}</p>
            </div>

            <!-- 姓名输入 -->
            <div class="form-group">
                <label class="form-label" for="regName">姓名</label>
                <input
                    type="text"
                    id="regName"
                    class="form-input"
                    :class="{ 'form-input--error': errorsR.name }"
                    v-model.trim="insertStudentDTOR.name"
                    placeholder="请输入真实姓名"
                    @blur="checkNameF" />
                <p class="error-text" v-if="errorsR.name">{{ errorsR.name }}</p>
            </div>

            <!-- 加权成绩输入 -->
            <div class="form-group">
                <label class="form-label" for="regCourse">加权成绩</label>
                <input
                    type="number"
                    id="regCourse"
                    class="form-input"
                    :class="{ 'form-input--error': errorsR.course }"
                    v-model="insertStudentDTOR.course"
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="0-100，最多两位小数"
                    @blur="checkCourseF" />
                <p class="error-text" v-if="errorsR.course">{{ errorsR.course }}</p>
            </div>

            <!-- 手机号输入 -->
            <div class="form-group">
                <label class="form-label" for="regPhone">手机号</label>
                <input
                    type="tel"
                    id="regPhone"
                    class="form-input"
                    :class="{ 'form-input--error': errorsR.phone }"
                    v-model.trim="insertStudentDTOR.phone"
                    placeholder="示例：13800138000"
                    maxlength="11"
                    @blur="checkPhoneF" />
                <p class="error-text" v-if="errorsR.phone">{{ errorsR.phone }}</p>
            </div>

            <!-- 学院选择 -->
            <div class="form-group">
                <label class="form-label" for="regCollege">所属学院</label>
                <select
                    id="regCollege"
                    class="form-select"
                    v-model="majorsR"
                    :disabled="!collegesAndMajorListR?.length">
                    <option :value="[]" disabled>
                        {{ !collegesAndMajorListR?.length ? '暂无学院' : '请选择学院' }}
                    </option>
                    <option
                        v-for="college in collegesAndMajorListR"
                        :key="college.college?.id"
                        :value="college.majors">
                        {{ college.college?.name }}
                    </option>
                </select>
            </div>

            <!-- 专业选择 -->
            <div class="form-group">
                <label class="form-label" for="regMajor">所属专业</label>
                <select
                    id="regMajor"
                    class="form-select"
                    :class="{ 'form-input--error': errorsR.stuMajorId }"
                    v-model="insertStudentDTOR.stuMajorId"
                    @change="checkMajorF"
                    :disabled="majorsR.length === 0">
                    <!-- <option value="" disabled>{{ majorsR.length === 0 ? '暂无专业' : '请选择专业' }}</option> -->
                    <option v-for="major in majorsR" :key="major.id" :value="major.id">
                        {{ major.name }}
                    </option>
                </select>
                <p class="error-text" v-if="errorsR.stuMajorId">{{ errorsR.stuMajorId }}</p>
            </div>

            <!-- 注册按钮 -->
            <button type="submit" class="submit-btn" :disabled="Object.keys(errorsR).length > 0">
                <span v-if="isLoadingR">注册中...</span>
                <span v-else>注册</span>
            </button>
        </form>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { validator } from '@/components/checkFormat/validator'
import type { InsertStudentDTO, MajorForShowDTO } from '@/types/index.ts'
import { CommonService } from '@/services/CommonService'
import { Icon } from '@iconify/vue'

interface ERRORInsertStudentDTO {
    account?: string
    password?: string
    name?: string
    course?: string
    phone?: string
    stuMajorId?: string
}

const majorsR = ref<MajorForShowDTO[]>([])
const initInsertStudentDTOR = () => ({
    account: '',
    password: '',
    name: '',
    course: 0,
    phone: '',
    stuMajorId: ''
})
// 表单状态
const insertStudentDTOR = ref<InsertStudentDTO>({})
insertStudentDTOR.value = initInsertStudentDTOR()
const errorsR = ref<ERRORInsertStudentDTO>({})
const showPwdR = ref(false)
const { data: collegesAndMajorListR, isLoading: isLoadingR } =
    CommonService.getAllCollegeAndMajorsService()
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
        insertStudentDTOR.value = initInsertStudentDTOR()
        isLoadingR.value = false
    }
}
</script>

<style scoped>
.register-form {
    display: flex;
    flex-direction: row; /* 水平排列 */
    flex-wrap: wrap; /* 允许换行 */
    gap: 16px;
}

.form-group {
    /* width: 100%; */
    flex: 0 0 calc(50% - 16px); /* 每行两个，减去gap的一半 */
    display: flex;
    flex-direction: column;
    position: relative;
    gap: 6px;
}

.form-label {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
}

.form-input,
.form-select {
    height: 44px;
    padding: 0 14px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 14px;
    transition: all 0.2s ease;
}

.form-input:focus,
.form-select:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.form-input--error {
    border-color: #ef4444 !important;
}

.password-icon {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #6b7280;
    cursor: pointer;
    font-size: 16px;
}

.password-icon:hover {
    color: #10b981;
}

.error-text {
    font-size: 12px;
    color: #ef4444;
    margin-top: -4px;
}

.submit-btn {
    width: 100%;
    height: 44px;
    background-color: #3b82f6;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 8px;
}

.submit-btn:hover {
    background-color: #2563eb;
}

.submit-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}
</style>
