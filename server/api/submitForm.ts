import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  if (!body.userId) {
    throw createError({
      statusCode: 400,
      statusMessage: '缺少用户ID'
    })
  }
  
  try {
    // 定义数据目录和文件路径
    const dataDir = path.join(process.cwd(), 'data')
    const submissionsPath = path.join(dataDir, 'submissions.json')
    const formsPath = path.join(dataDir, 'forms.json')
    
    // 确保数据目录存在
    try {
      await fs.access(dataDir)
    } catch {
      await fs.mkdir(dataDir, { recursive: true })
    }
    
    // 读取或创建提交状态记录
    let submissions: any = {}
    try {
      const submissionsData = await fs.readFile(submissionsPath, 'utf-8')
      submissions = JSON.parse(submissionsData)
    } catch {
      // 文件不存在，使用空对象
    }
    
    // 检查是否已经提交过
    if (submissions[body.userId]) {
      return {
        success: false,
        message: '您已经提交过申请，请勿重复提交'
      }
    }
    
    // 读取或创建表单数据记录
    let forms = []
    try {
      const formsData = await fs.readFile(formsPath, 'utf-8')
      forms = JSON.parse(formsData)
    } catch {
      // 文件不存在，使用空数组
    }
    
    // 添加提交时间
    const submissionTime = new Date().toISOString()
    const formData = {
      ...body,
      submissionTime
    }
    
    // 更新提交状态
    submissions[body.userId] = {
      submitted: true,
      submissionTime
    }
    
    // 添加表单数据
    forms.push(formData)
    
    // 保存到文件
    await fs.writeFile(submissionsPath, JSON.stringify(submissions, null, 2))
    await fs.writeFile(formsPath, JSON.stringify(forms, null, 2))
    
    // 发送邮件（调用邮件发送API）
    try {
      await $fetch('/api/sendEmail', {
        method: 'POST',
        body: formData
      })
    } catch (emailError) {
      console.error('邮件发送失败:', emailError)
      // 邮件发送失败不影响表单提交成功
    }
    
    return {
      success: true,
      message: '提交成功',
      submissionTime
    }
  } catch (error) {
    console.error('表单提交失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '表单提交失败'
    })
  }
}) 