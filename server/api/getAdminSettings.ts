import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  try {
    // 定义设置文件路径
    const settingsPath = path.join(process.cwd(), 'data', 'admin-settings.json')
    
    // 读取设置文件
    try {
      const data = await fs.readFile(settingsPath, 'utf-8')
      const settings = JSON.parse(data)
      return settings
    } catch {
      // 文件不存在，返回默认设置
      return {
        skipReview: false
      }
    }
  } catch (error) {
    console.error('获取管理设置失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '获取管理设置失败'
    })
  }
}) 