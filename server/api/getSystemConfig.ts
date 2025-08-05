import { promises as fs } from 'fs'
import path from 'path'

// 默认配置
const DEFAULT_CONFIG = {
  reviewTimeMinutes: 30,
  userIdExpireHours: 24,
  amountOptions: [
    '30,000元',
    '50,000元', 
    '80,000元',
    '100,000元',
    '150,000元',
    '200,000元'
  ]
}

export default defineEventHandler(async (event) => {
  try {
    // 定义配置文件路径
    const configPath = path.join(process.cwd(), 'data', 'system-config.json')
    
    // 读取配置文件
    try {
      const data = await fs.readFile(configPath, 'utf-8')
      const config = JSON.parse(data)
      // 合并默认配置，确保所有字段都存在
      return { ...DEFAULT_CONFIG, ...config }
    } catch {
      // 文件不存在，返回默认配置
      return DEFAULT_CONFIG
    }
  } catch (error) {
    console.error('获取系统配置失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '获取系统配置失败'
    })
  }
}) 