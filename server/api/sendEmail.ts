import nodemailer from 'nodemailer'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  try {
    // 创建邮件传输器（这里使用QQ邮箱示例，您需要根据实际情况修改）
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.qq.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER, // 发送方邮箱
        pass: process.env.EMAIL_PASS  // 邮箱授权码
      }
    })
    
    // 格式化表单数据为HTML
    const formatFormData = (data: any) => {
      return `
        <h2>新的预审信息表单提交</h2>
        <p><strong>提交时间:</strong> ${new Date(data.submissionTime).toLocaleString('zh-CN')}</p>
        <p><strong>用户ID:</strong> ${data.userId}</p>
        <hr>
        <table style="border-collapse: collapse; width: 100%;">
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">申请人姓名</td><td style="border: 1px solid #ddd; padding: 8px;">${data.name || '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">性别</td><td style="border: 1px solid #ddd; padding: 8px;">${data.gender || '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">身份证号码</td><td style="border: 1px solid #ddd; padding: 8px;">${data.idCard || '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">受教育程度</td><td style="border: 1px solid #ddd; padding: 8px;">${data.education || '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">婚姻情况</td><td style="border: 1px solid #ddd; padding: 8px;">${data.maritalStatus || '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">工作单位</td><td style="border: 1px solid #ddd; padding: 8px;">${data.workplace || '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">公积金缴纳数额</td><td style="border: 1px solid #ddd; padding: 8px;">${data.providentFund ? data.providentFund + '元/月' : '-'}</td></tr>
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">是否有房产</td><td style="border: 1px solid #ddd; padding: 8px;">${data.hasProperty || '-'}</td></tr>
          ${data.hasProperty === '有' ? `<tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">房产面积</td><td style="border: 1px solid #ddd; padding: 8px;">${data.propertyArea ? data.propertyArea + '平方米' : '-'}</td></tr>` : ''}
          <tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">是否有机动车</td><td style="border: 1px solid #ddd; padding: 8px;">${data.hasVehicle || '-'}</td></tr>
          ${data.hasVehicle === '有' ? `<tr><td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">车辆品牌与型号</td><td style="border: 1px solid #ddd; padding: 8px;">${data.vehicleModel || '-'}</td></tr>` : ''}
        </table>
      `
    }
    
    // 检查必要的环境变量
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_TO) {
      throw createError({
        statusCode: 500,
        statusMessage: '邮件配置不完整，请检查环境变量'
      })
    }
    
    // 邮件选项
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO, // 接收方邮箱
      subject: `新的预审信息表单提交 - ${body.name}`,
      html: formatFormData(body)
    }
    
    // 发送邮件
    const info = await transporter.sendMail(mailOptions)
    
    console.log('邮件发送成功:', info.messageId)
    
    return {
      success: true,
      message: '邮件发送成功',
      messageId: info.messageId
    }
  } catch (error) {
    console.error('邮件发送失败:', error)
    throw createError({
      statusCode: 500,
      statusMessage: '邮件发送失败'
    })
  }
})