<template>
  <div class="form-container">
    <!-- 顶部标题 -->
    <van-nav-bar title="信息收集" />
    
    <!-- 表单内容 -->
    <van-form @submit="onSubmit" @failed="onFailed">
      <van-cell-group inset>
        <!-- 申请人姓名 -->
        <van-field
          v-model="formData.name"
          name="name"
          label="申请人姓名"
          placeholder="请输入姓名"
          :rules="[{ required: true, message: '请填写申请人姓名' }]"
        />
        
        <!-- 性别 -->
        <van-field
          v-model="formData.gender"
          readonly
          clickable
          name="gender"
          label="性别"
          placeholder="请选择性别"
          @click="showGenderPicker = true"
        />
        
        <!-- 身份证号码 -->
        <van-field
          v-model="formData.idCard"
          name="idCard"
          label="身份证号码"
          placeholder="请输入身份证号码"
          :rules="idCardRules"
        />
        
        <!-- 受教育程度 -->
        <van-field
          v-model="formData.education"
          readonly
          clickable
          name="education"
          label="受教育程度"
          placeholder="请选择受教育程度"
          @click="showEducationPicker = true"
        />
        
        <!-- 婚姻情况 -->
        <van-field
          v-model="formData.maritalStatus"
          readonly
          clickable
          name="maritalStatus"
          label="婚姻情况"
          placeholder="请选择婚姻情况"
          :rules="[{ required: true, message: '请选择婚姻情况' }]"
          @click="showMaritalPicker = true"
        />
        
        <!-- 工作单位 -->
        <van-field
          v-model="formData.workplace"
          name="workplace"
          label="工作单位"
          placeholder="请输入工作单位"
          :rules="[{ required: true, message: '请填写工作单位' }]"
        />
        
        <!-- 公积金缴纳数额 -->
        <van-field
          v-model="formData.providentFund"
          name="providentFund"
          label="公积金缴纳数额"
          placeholder="请输入每月缴纳金额（元）"
          type="number"
          :rules="[{ required: true, message: '请填写公积金缴纳数额' }]"
        />
        
        <!-- 是否有房产 -->
        <van-field
          v-model="formData.hasProperty"
          readonly
          clickable
          name="hasProperty"
          label="是否有房产"
          placeholder="请选择"
          :rules="[{ required: true, message: '请选择是否有房产' }]"
          @click="showPropertyPicker = true"
        />
        
        <!-- 房产面积 -->
        <van-field
          v-if="formData.hasProperty === '有'"
          v-model="formData.propertyArea"
          name="propertyArea"
          label="房产面积"
          placeholder="请输入房产面积（平方米）"
          type="number"
          :rules="[{ required: true, message: '请填写房产面积' }]"
        />
        
        <!-- 是否有机动车 -->
        <van-field
          v-model="formData.hasVehicle"
          readonly
          clickable
          name="hasVehicle"
          label="是否有机动车"
          placeholder="请选择"
          :rules="[{ required: true, message: '请选择是否有机动车' }]"
          @click="showVehiclePicker = true"
        />
        
        <!-- 车辆品牌与型号 -->
        <van-field
          v-if="formData.hasVehicle === '有'"
          v-model="formData.vehicleModel"
          name="vehicleModel"
          label="车辆品牌与型号"
          placeholder="请输入车辆品牌与型号"
          :rules="[{ required: true, message: '请填写车辆品牌与型号' }]"
        />
      </van-cell-group>
      
      <!-- 提交按钮 -->
      <div style="margin: 16px;">
        <van-button 
          round 
          block 
          type="primary" 
          native-type="submit"
          :loading="submitting"
          loading-text="提交中..."
        >
          提交申请
        </van-button>
      </div>
    </van-form>
    
    <!-- 性别选择器 -->
    <van-popup v-model:show="showGenderPicker" position="bottom">
      <van-picker
        :columns="genderColumns"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>
    
    <!-- 受教育程度选择器 -->
    <van-popup v-model:show="showEducationPicker" position="bottom">
      <van-picker
        :columns="educationColumns"
        @confirm="onEducationConfirm"
        @cancel="showEducationPicker = false"
      />
    </van-popup>
    
    <!-- 婚姻情况选择器 -->
    <van-popup v-model:show="showMaritalPicker" position="bottom">
      <van-picker
        :columns="maritalColumns"
        @confirm="onMaritalConfirm"
        @cancel="showMaritalPicker = false"
      />
    </van-popup>
    
    <!-- 房产选择器 -->
    <van-popup v-model:show="showPropertyPicker" position="bottom">
      <van-picker
        :columns="propertyColumns"
        @confirm="onPropertyConfirm"
        @cancel="showPropertyPicker = false"
      />
    </van-popup>
    
    <!-- 机动车选择器 -->
    <van-popup v-model:show="showVehiclePicker" position="bottom">
      <van-picker
        :columns="vehicleColumns"
        @confirm="onVehicleConfirm"
        @cancel="showVehiclePicker = false"
      />
    </van-popup>
  </div>
</template>

<script lang="ts" setup>
// 表单数据
const formData = ref({
  name: '',
  gender: '',
  idCard: '',
  education: '',
  maritalStatus: '',
  workplace: '',
  providentFund: '',
  hasProperty: '',
  propertyArea: '',
  hasVehicle: '',
  vehicleModel: ''
})

// 显示选择器的状态
const showGenderPicker = ref(false)
const showEducationPicker = ref(false)
const showMaritalPicker = ref(false)
const showPropertyPicker = ref(false)
const showVehiclePicker = ref(false)

// 提交状态
const submitting = ref(false)

// 用户ID
const userId = ref('')

// 系统配置
const systemConfig = ref({
  userIdExpireHours: 24
})

// 表单验证规则
const idCardRules = [
  { required: true, message: '请填写身份证号码' },
  { 
    pattern: /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/, 
    message: '请输入正确的身份证号码' 
  }
]

// 选择器选项
const genderColumns = [
  { text: '男', value: '男' },
  { text: '女', value: '女' }
]
const educationColumns = [
  { text: '小学', value: '小学' },
  { text: '初中', value: '初中' },
  { text: '高中', value: '高中' },
  { text: '中专', value: '中专' },
  { text: '大专', value: '大专' },
  { text: '本科', value: '本科' },
  { text: '硕士', value: '硕士' },
  { text: '博士', value: '博士' }
]
const maritalColumns = [
  { text: '未婚', value: '未婚' },
  { text: '已婚', value: '已婚' }
]
const propertyColumns = [
  { text: '无', value: '无' },
  { text: '有', value: '有' }
]
const vehicleColumns = [
  { text: '无', value: '无' },
  { text: '有', value: '有' }
]

// 生成用户ID
const generateUserId = () => {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

// 获取或创建用户ID
const getUserId = () => {
  if (import.meta.client) {
    const storedData = localStorage.getItem('userFormData')
    if (storedData) {
      const data = JSON.parse(storedData)
      const now = Date.now()
      // 检查是否在有效期内（使用动态配置）
      const expireMs = systemConfig.value.userIdExpireHours * 60 * 60 * 1000
      if (now - data.timestamp < expireMs) {
        return data.userId
      }
    }
    // 生成新的用户ID
    const newUserId = generateUserId()
    localStorage.setItem('userFormData', JSON.stringify({
      userId: newUserId,
      timestamp: Date.now()
    }))
    return newUserId
  }
  return ''
}

// 选择器确认事件
const onGenderConfirm = (event) => {
  formData.value.gender = event.selectedOptions[0].text
  showGenderPicker.value = false
}

const onEducationConfirm = (event) => {
  formData.value.education = event.selectedOptions[0].text
  showEducationPicker.value = false
}

const onMaritalConfirm = (event) => {
  formData.value.maritalStatus = event.selectedOptions[0].text
  showMaritalPicker.value = false
}

const onPropertyConfirm = (event) => {
  const value = event.selectedOptions[0].text
  formData.value.hasProperty = value
  if (value === '无') {
    formData.value.propertyArea = ''
  }
  showPropertyPicker.value = false
}

const onVehicleConfirm = (event) => {
  const value = event.selectedOptions[0].text
  formData.value.hasVehicle = value
  if (value === '无') {
    formData.value.vehicleModel = ''
  }
  showVehiclePicker.value = false
}

// 重置表单
const resetForm = () => {
  formData.value = {
    name: '',
    gender: '',
    idCard: '',
    education: '',
    maritalStatus: '',
    workplace: '',
    providentFund: '',
    hasProperty: '',
    propertyArea: '',
    hasVehicle: '',
    vehicleModel: ''
  }
}
// 表单提交
const onSubmit = async () => {
  submitting.value = true
  
  try {
    // 检查是否已经提交过
    const checkResponse: any = await $fetch(`/api/checkSubmission?userId=${userId.value}`)
    if (checkResponse.submitted) {
      // 已提交，跳转到审核页面
      await navigateTo(`/review?userId=${userId.value}`)
      return
    }
    
    // 提交表单数据
    const submitData = {
      userId: userId.value,
      ...formData.value
    }
    
    const response: any = await $fetch('/api/submitForm', {
      method: 'POST',
      body: submitData
    })
    
    if (response.success) {
      // 跳转到审核页面
      await navigateTo(`/review?userId=${userId.value}`)
    } else {
      throw new Error(response.message || '提交失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    alert('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 表单验证失败
const onFailed = (errorInfo: any) => {
  console.log('验证失败', errorInfo)
}

// 检查用户提交状态并处理跳转
const checkUserStatusAndRedirect = async () => {
  if (!userId.value) return
  
  try {
    const response = await $fetch(`/api/checkSubmission?userId=${userId.value}`)
    if (response.submitted) {
      // 已提交，直接跳转到审核页面
      await navigateTo(`/review?userId=${userId.value}`)
    }
  } catch (error) {
    console.error('检查用户状态失败:', error)
    // 检查失败不影响正常使用
  }
}

// 获取系统配置
const getSystemConfig = async () => {
  try {
    const response = await $fetch('/api/getSystemConfig')
    systemConfig.value = response
  } catch (error) {
    console.error('获取系统配置失败:', error)
  }
}

// 页面加载时初始化用户ID
onMounted(async () => {
  await getSystemConfig()
  userId.value = getUserId()
  console.log('¬∆¬ userId', userId.value);
  
  // 检查用户是否已提交，如果是则直接跳转
  await checkUserStatusAndRedirect()
})

// 跳转到管理页面
const goAdmin = () => {
  navigateTo('/admin')
}
</script>

<style scoped>
.form-container {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.van-cell-group {
  margin: 16px;
}
</style>