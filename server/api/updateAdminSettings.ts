import { promises as fs } from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  try {
    // 定义数据目录和设置文件路径
    const dataDir = path.join(process.cwd(), 'data')
    const settingsPath = path.join(dataDir, 'admin-settings.json')
    
    // 确保数据目录存在
    try {
      await fs.access(dataDir)
    } catch {
      await fs.mkdir(dataDir, { recursive: true })
    }
    
    // 读取现有设置
    let settings = {
      skipReview: false
    }
    
    try {
      const data = await fs.readFile(settingsPath, 'utf-8')
      settings = JSON.parse(data)
    } catch {
      // 文件不存在，使用默认设置
    }
    
    // 更新设置
    settings = {
      ...settings,
      ...body,
      updatedAt: new Date().toISOString()
    }
    
    // 保存设置
    await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2))
    
    return {
      success: true,
      message: '设置更新成功'
    }
  } catch (error) {
    console.error('更新管理设置失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '更新管理设置失败'
    })
  }
}) 