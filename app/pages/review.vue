<template>
  <div class="review-container">
    <van-nav-bar title="审核进度" />
    
    <div class="content">
      <!-- 审核中状态 -->
      <div v-if="reviewStatus === 'reviewing'" class="review-status">
        <div class="icon-container">
          <van-loading size="40px" color="#1989fa" />
        </div>
        <h2>申请审核中</h2>
        <p class="desc">您的申请正在审核中，请耐心等待...</p>
        <p class="time-info">预计审核时间：{{ systemConfig.reviewTimeMinutes }}分钟</p>
        
        <div class="progress-info">
          <van-steps :active="1" direction="vertical">
            <van-step>
              <h3>提交申请</h3>
              <p>{{ formatTime(submissionTime) }}</p>
            </van-step>
            <van-step>
              <h3>资料审核</h3>
              <p>审核中...</p>
            </van-step>
            <van-step>
              <h3>预审额度</h3>
              <p>待处理</p>
            </van-step>
          </van-steps>
        </div>
      </div>
      
      <!-- 审核成功状态 -->
      <div v-if="reviewStatus === 'approved'" class="review-success">
        <div class="icon-container">
          <van-icon name="passed" size="60px" color="#07c160" />
        </div>
        <h2>审核成功</h2>
        <div class="amount-info">
          <p class="amount-label">您的额度为</p>
          <p class="amount-value">{{ approvedAmount }}</p>
        </div>
        <p class="footer-text">以线下实际申请为主</p>
        
        <!--         <div class="action-buttons">
          <van-button type="primary" block round @click="router.push('/')">
            返回首页
          </van-button>
        </div> -->
      </div>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const router = useRouter()

const reviewStatus = ref('reviewing') // 'reviewing' | 'approved'
const submissionTime = ref('')
const approvedAmount = ref('')

// 系统配置
const systemConfig = ref({
  reviewTimeMinutes: 30,
  amountOptions: ['30,000元', '50,000元', '80,000元', '100,000元', '150,000元', '200,000元']
})

// 生成随机额度
const generateRandomAmount = () => {
  const options = systemConfig.value.amountOptions
  return options[Math.floor(Math.random() * options.length)]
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

// 检查审核状态
const checkReviewStatus = async () => {
  const userId = route.query.userId
  if (!userId) {
    router.push('/')
    return
  }
  
  try {
    // 获取提交状态和时间
    const response = await $fetch(`/api/checkSubmission?userId=${userId}`)
    if (!response.submitted) {
      router.push('/')
      return
    }
    
    submissionTime.value = response.submissionTime
    
    // 检查管理开关
    const adminResponse = await $fetch('/api/getAdminSettings')
    if (adminResponse.skipReview) {
      reviewStatus.value = 'approved'
      approvedAmount.value = generateRandomAmount()
      return
    }
    
    // 检查是否已经过审核时间
    const submitTime = new Date(response.submissionTime)
    const now = new Date()
    const diffMinutes = (now - submitTime) / (1000 * 60)
    
    if (diffMinutes >= systemConfig.value.reviewTimeMinutes) {
      reviewStatus.value = 'approved'
      approvedAmount.value = generateRandomAmount()
    } else {
      reviewStatus.value = 'reviewing'
      // 设置定时器，审核时间后自动刷新
      const remainingTime = (systemConfig.value.reviewTimeMinutes - diffMinutes) * 60 * 1000
      setTimeout(() => {
        reviewStatus.value = 'approved'
        approvedAmount.value = generateRandomAmount()
      }, remainingTime)
    }
  } catch (error) {
    console.error('检查审核状态失败:', error)
    router.push('/')
  }
}

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleString('zh-CN')
}



onMounted(async () => {
  await getSystemConfig()
  checkReviewStatus()
})
</script>

<style scoped>
.review-container {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding: 20px;
}

.review-status, .review-success {
  background: white;
  border-radius: 12px;
  padding: 30px 20px;
  text-align: center;
  margin-bottom: 20px;
}

.icon-container {
  margin-bottom: 20px;
}

h2 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #323233;
}

.desc {
  color: #646566;
  font-size: 16px;
  margin-bottom: 20px;
}

.time-info {
  color: #1989fa;
  font-size: 14px;
  margin-bottom: 30px;
}

.progress-info {
  text-align: left;
  margin-top: 30px;
}

.amount-info {
  margin: 30px 0;
}

.amount-label {
  color: #646566;
  font-size: 16px;
  margin-bottom: 10px;
}

.amount-value {
  color: #07c160;
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 20px;
}

.footer-text {
  color: #969799;
  font-size: 12px;
  margin-bottom: 30px;
}

.action-buttons {
  margin-top: 30px;
}
</style> 