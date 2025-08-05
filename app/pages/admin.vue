<template>
    <div>
        <div class="admin-container">
            <van-nav-bar title="系统管理" />

            <div class="content">
                <van-cell-group inset>
                    <van-cell>
                        <template #title>
                            <span class="setting-title">跳过审核流程</span>
                            <p class="setting-desc">开启后，用户提交申请将直接显示审核成功</p>
                        </template>
                        <template #right-icon>
                            <van-switch v-model="skipReview" @change="onSwitchChange" :loading="switchLoading" />
                        </template>
                    </van-cell>
                </van-cell-group>

                <van-cell-group inset>
                    <van-cell>
                        <template #title>
                            <span class="setting-title">审核时间</span>
                            <p class="setting-desc">用户提交后的审核等待时间（分钟）</p>
                        </template>
                        <template #right-icon>
                            <van-field v-model="systemConfig.reviewTimeMinutes" type="number" placeholder="30"
                                style="width: 80px; text-align: right;" @blur="updateSystemConfig" />
                        </template>
                    </van-cell>

                    <van-cell>
                        <template #title>
                            <span class="setting-title">用户ID有效期</span>
                            <p class="setting-desc">用户ID的过期时间（小时）</p>
                        </template>
                        <template #right-icon>
                            <van-field v-model="systemConfig.userIdExpireHours" type="number" placeholder="24"
                                style="width: 80px; text-align: right;" @blur="updateSystemConfig" />
                        </template>
                    </van-cell>

                    <van-cell>
                        <template #title>
                            <span class="setting-title">额度选项管理</span>
                            <p class="setting-desc">点击管理可选的额度选项</p>
                        </template>
                        <template #right-icon>
                            <van-button size="small" @click="showAmountManager = true">管理</van-button>
                        </template>
                    </van-cell>
                </van-cell-group>
                <van-cell-group inset>
                    <van-cell>
                        <template #title>
                            <span class="setting-title">总提交数</span>
                        </template>
                        <template #value>
                            <span class="stat-value">{{ totalSubmissions }}</span>
                        </template>
                    </van-cell>

                    <van-cell>
                        <template #title>
                            <span class="setting-title">今日提交数</span>
                        </template>
                        <template #value>
                            <span class="stat-value">{{ todaySubmissions }}</span>
                        </template>
                    </van-cell>
                </van-cell-group>

                <div class="action-section">
                    <van-button type="danger" block round @click="clearData">
                        清空所有数据
                    </van-button>
                </div>
            </div>
        </div>

        <!-- 额度选项管理弹窗 -->
        <van-popup v-model:show="showAmountManager" position="bottom" style="height: 60%;">
            <div class="amount-manager">
                <div class="manager-header">
                    <h3>额度选项管理</h3>
                    <van-button size="small" @click="addAmountOption">添加</van-button>
                </div>

                <div class="amount-list">
                    <div v-for="(amount, index) in systemConfig.amountOptions" :key="index" class="amount-item">
                        <van-field v-model="systemConfig.amountOptions[index]" placeholder="请输入额度"
                            @blur="updateSystemConfig" />
                        <van-button size="small" type="danger" @click="removeAmountOption(index)"
                            :disabled="systemConfig.amountOptions.length <= 1">
                            删除
                        </van-button>
                    </div>
                </div>

                <div class="manager-footer">
                    <van-button type="primary" block @click="showAmountManager = false">
                        完成
                    </van-button>
                </div>
            </div>
        </van-popup>
    </div>
</template>

<script setup>
import { showToast, showConfirmDialog } from 'vant'

const skipReview = ref(false)
const switchLoading = ref(false)
const totalSubmissions = ref(0)
const todaySubmissions = ref(0)
const showAmountManager = ref(false)

// 系统配置
const systemConfig = ref({
    reviewTimeMinutes: 30,
    userIdExpireHours: 24,
    amountOptions: ['30,000元', '50,000元', '80,000元', '100,000元', '150,000元', '200,000元']
})

// 获取管理设置
const getAdminSettings = async () => {
    try {
        const response = await $fetch('/api/getAdminSettings')
        skipReview.value = response.skipReview
    } catch (error) {
        console.error('获取设置失败:', error)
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

// 更新系统配置
const updateSystemConfig = async () => {
    try {
        await $fetch('/api/updateSystemConfig', {
            method: 'POST',
            body: systemConfig.value
        })

        showToast({
            type: 'success',
            message: '配置更新成功'
        })
    } catch (error) {
        console.error('更新系统配置失败:', error)
        showToast({
            type: 'fail',
            message: '配置更新失败'
        })
    }
}

// 添加额度选项
const addAmountOption = () => {
    systemConfig.value.amountOptions.push('50,000元')
}

// 删除额度选项
const removeAmountOption = (index) => {
    if (systemConfig.value.amountOptions.length > 1) {
        systemConfig.value.amountOptions.splice(index, 1)
        updateSystemConfig()
    }
}

// 获取统计数据
const getStatistics = async () => {
    try {
        const response = await $fetch('/api/getStatistics')
        totalSubmissions.value = response.total
        todaySubmissions.value = response.today
    } catch (error) {
        console.error('获取统计失败:', error)
    }
}

// 开关变化
const onSwitchChange = async (value) => {
    switchLoading.value = true

    try {
        await $fetch('/api/updateAdminSettings', {
            method: 'POST',
            body: { skipReview: value }
        })

        // 显示成功提示
        showToast({
            type: 'success',
            message: value ? '已开启跳过审核' : '已关闭跳过审核'
        })
    } catch (error) {
        console.error('更新设置失败:', error)
        // 恢复开关状态
        skipReview.value = !value
        showToast({
            type: 'fail',
            message: '设置更新失败'
        })
    } finally {
        switchLoading.value = false
    }
}

// 清空数据
const clearData = async () => {
    try {
        await showConfirmDialog({
            title: '确认清空',
            message: '确定要清空所有数据吗？此操作不可恢复。'
        })

        await $fetch('/api/clearData', {
            method: 'POST'
        })

        showToast({
            type: 'success',
            message: '数据已清空'
        })

        // 刷新统计
        getStatistics()
    } catch (error) {
        if (error !== 'cancel') {
            console.error('清空数据失败:', error)
            showToast({
                type: 'fail',
                message: '清空失败'
            })
        }
    }
}

onMounted(() => {
    getAdminSettings()
    getStatistics()
    getSystemConfig()
})
</script>

<style scoped>
.admin-container {
    min-height: 100vh;
    background-color: #f7f8fa;
}

.content {
    padding: 16px 0;
}

.van-cell-group {
    margin-bottom: 16px;
}

.setting-title {
    font-weight: 500;
    color: #323233;
}

.setting-desc {
    font-size: 12px;
    color: #969799;
    margin-top: 4px;
    margin-bottom: 0;
}

.stat-value {
    color: #1989fa;
    font-weight: 600;
}

.action-section {
    padding: 20px 16px;
}

.amount-manager {
    padding: 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.manager-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.manager-header h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
}

.amount-list {
    flex: 1;
    overflow-y: auto;
}

.amount-item {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
}

.amount-item .van-field {
    flex: 1;
}

.manager-footer {
    margin-top: 20px;
}
</style>