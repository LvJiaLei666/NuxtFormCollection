import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const dataDir = path.join(projectRoot, 'data');
const outputDataDir = path.join(projectRoot, '.output', 'data');
const backupDir = path.join(projectRoot, '.data-backup');

console.log('🚀 开始构建流程...');

// 创建备份目录
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// 备份数据函数
function backupData() {
  console.log('📦 备份数据文件...');
  
  // 备份 .output/data 目录（如果存在）
  if (fs.existsSync(outputDataDir)) {
    const backupOutputData = path.join(backupDir, 'output-data');
    if (fs.existsSync(backupOutputData)) {
      fs.rmSync(backupOutputData, { recursive: true, force: true });
    }
    fs.cpSync(outputDataDir, backupOutputData, { recursive: true });
    console.log('✅ 已备份 .output/data 目录');
  }
  
  // 备份 data 目录
  if (fs.existsSync(dataDir)) {
    const backupData = path.join(backupDir, 'data');
    if (fs.existsSync(backupData)) {
      fs.rmSync(backupData, { recursive: true, force: true });
    }
    fs.cpSync(dataDir, backupData, { recursive: true });
    console.log('✅ 已备份 data 目录');
  }
}

// 恢复数据函数
function restoreData() {
  console.log('🔄 恢复数据文件...');
  
  // 恢复 .output/data 目录
  const backupOutputData = path.join(backupDir, 'output-data');
  if (fs.existsSync(backupOutputData)) {
    if (fs.existsSync(outputDataDir)) {
      fs.rmSync(outputDataDir, { recursive: true, force: true });
    }
    fs.mkdirSync(path.dirname(outputDataDir), { recursive: true });
    fs.cpSync(backupOutputData, outputDataDir, { recursive: true });
    console.log('✅ 已恢复 .output/data 目录');
  }
  
  // 恢复 data 目录
  const backupData = path.join(backupDir, 'data');
  if (fs.existsSync(backupData)) {
    if (fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
    fs.cpSync(backupData, dataDir, { recursive: true });
    console.log('✅ 已恢复 data 目录');
  }
}

// 清理备份目录
function cleanupBackup() {
  console.log('🧹 清理备份文件...');
  if (fs.existsSync(backupDir)) {
    fs.rmSync(backupDir, { recursive: true, force: true });
    console.log('✅ 已清理备份文件');
  }
}

try {
  // 1. 备份数据
  backupData();
  
  // 2. 执行构建
  console.log('🔨 开始构建项目...');
  execSync('pnpm run build:nuxt', { 
    stdio: 'inherit',
    cwd: projectRoot 
  });
  console.log('✅ 构建完成');
  
  // 3. 恢复数据
  restoreData();
  
  console.log('🎉 构建流程完成！数据已成功保护。');
  
} catch (error) {
  console.error('❌ 构建过程中出现错误:', error.message);
  
  // 发生错误时也要尝试恢复数据
  try {
    restoreData();
    console.log('✅ 已尝试恢复数据');
  } catch (restoreError) {
    console.error('❌ 恢复数据时出现错误:', restoreError.message);
  }
  
  process.exit(1);
} finally {
  // 清理备份文件
  cleanupBackup();
} 