import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  try {
    // 定义数据目录和配置文件路径
    const dataDir = path.join(process.cwd(), 'data')
    const configPath = path.join(dataDir, 'system-config.json')
    
    // 确保数据目录存在
    try {
      await fs.access(dataDir)
    } catch {
      await fs.mkdir(dataDir, { recursive: true })
    }
    
    // 验证配置数据
    const config = {
      reviewTimeMinutes: Number(body.reviewTimeMinutes) || 30,
      userIdExpireHours: Number(body.userIdExpireHours) || 24,
      amountOptions: Array.isArray(body.amountOptions) ? body.amountOptions : [
        '30,000元', '50,000元', '80,000元', '100,000元', '150,000元', '200,000元'
      ],
      updatedAt: new Date().toISOString()
    }
    
    // 保存配置
    await fs.writeFile(configPath, JSON.stringify(config, null, 2))
    
    return {
      success: true,
      message: '系统配置更新成功',
      config
    }
  } catch (error) {
    console.error('更新系统配置失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '更新系统配置失败'
    })
  }
}) 