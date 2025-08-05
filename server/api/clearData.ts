import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  try {
    // 定义数据文件路径
    const dataDir = path.join(process.cwd(), 'data')
    const submissionsPath = path.join(dataDir, 'submissions.json')
    const formsPath = path.join(dataDir, 'forms.json')
    
    // 清空提交状态文件
    try {
      await fs.writeFile(submissionsPath, '{}')
    } catch (error) {
      console.log('submissions.json 文件不存在或清空失败')
    }
    
    // 清空表单数据文件
    try {
      await fs.writeFile(formsPath, '[]')
    } catch (error) {
      console.log('forms.json 文件不存在或清空失败')
    }
    
    return {
      success: true,
      message: '数据清空成功'
    }
  } catch (error) {
    console.error('清空数据失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '清空数据失败'
    })
  }
}) 