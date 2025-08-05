import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const userId = query.userId as string
  
  if (!userId) {
    throw createError({
      statusCode: 400,
      statusMessage: '缺少用户ID'
    })
  }
  
  try {
    // 定义数据文件路径
    const dataPath = path.join(process.cwd(), 'data', 'submissions.json')
    
    // 检查文件是否存在
    try {
      await fs.access(dataPath)
    } catch {
      // 文件不存在，说明还没有提交记录
      return { submitted: false }
    }
    
    // 读取提交记录
    const data = await fs.readFile(dataPath, 'utf-8')
    const submissions = JSON.parse(data)
    
    // 检查用户是否已提交
    const userSubmission = submissions[userId]
    
    return {
      submitted: !!userSubmission,
      submissionTime: userSubmission?.submissionTime || null
    }
  } catch (error) {
    console.error('检查提交状态失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '检查提交状态失败'
    })
  }
}) 