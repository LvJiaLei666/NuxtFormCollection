import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  try {
    // 定义数据文件路径
    const formsPath = path.join(process.cwd(), 'data', 'forms.json')
    
    let forms = []
    try {
      const data = await fs.readFile(formsPath, 'utf-8')
      forms = JSON.parse(data)
    } catch {
      // 文件不存在，返回空数组
      forms = []
    }
  
    
    // 计算总数
    const total = forms.length
    
    // 计算今日提交数
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const todaySubmissions = forms.filter((form: any) => {
      const submitTime = new Date(form.submissionTime)
      return submitTime >= todayStart
    }).length
    
    return {
      total,
      today: todaySubmissions
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '获取统计数据失败'
    })
  }
}) 