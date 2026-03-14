// 简单的测试运行脚本
const { execSync } = require('child_process');

console.log('运行测试...');

try {
  // 使用npx运行jest
  const output = execSync('npx jest', { encoding: 'utf8', stdio: 'inherit' });
  console.log('测试运行成功！');
} catch (error) {
  console.error('测试运行失败:', error.message);
  process.exit(1);
}