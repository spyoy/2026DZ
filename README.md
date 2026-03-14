# 2026DZ - 对账应用

一个用于数据对账和分析的 Electron 应用程序，帮助用户管理财务数据、分析收支趋势、监控店铺业绩。

## 功能特性

- 📊 **数据可视化**：多种图表展示收支趋势、分类占比、店铺业绩等
- 🏪 **多店铺管理**：支持管理多个店铺的财务数据
- 💾 **数据导入导出**：支持数据的导入和导出功能
- 🔍 **数据对账**：帮助用户进行数据匹配和对账
- 🎨 **响应式设计**：适配不同屏幕尺寸
- 🌙 **深色模式**：支持亮色/深色主题切换
- 📈 **投资管理**：股东投资占比和分红记录管理

## 技术栈

- Electron
- HTML/CSS/JavaScript
- Chart.js（图表库）
- Node.js

## 安装步骤

1. 克隆仓库
   ```bash
   git clone https://github.com/spyoy/2026DZ.git
   cd 2026DZ
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 启动应用
   ```bash
   npm start
   ```

## 开发环境

- Node.js 14+
- npm 6+
- Electron 41+

## 项目结构

```
2026DZ/
├── src/                  # 源代码
│   ├── app.js            # 应用主逻辑
│   ├── charts.js         # 图表功能
│   ├── data.js           # 数据处理
│   └── ui.js             # 界面交互
├── __tests__/            # 测试文件
├── backups/              # 数据备份
├── index.html            # 主页面
├── main.js               # Electron 主进程
├── preload.js            # 预加载脚本
├── package.json          # 项目配置
├── .gitignore            # Git 忽略文件
└── README.md             # 项目说明
```

## 使用教程

### 1. 数据管理

- **添加记录**：在主界面填写日期、店铺、分类、金额等信息，点击"添加记录"按钮
- **编辑记录**：点击记录表格中的"编辑"按钮修改记录
- **删除记录**：点击记录表格中的"删除"按钮删除记录
- **筛选记录**：使用顶部的筛选器按店铺和分类筛选记录

### 2. 店铺管理

- **添加店铺**：在店铺管理页面点击"添加店铺"按钮
- **删除店铺**：在店铺列表中点击店铺旁边的"×"按钮
- **调整店铺顺序**：使用上下箭头调整店铺顺序

### 3. 图表分析

- **分类占比**：查看不同分类的收支占比
- **收支趋势**：查看一段时间内的收支变化趋势
- **店铺业绩**：比较不同店铺的收入和支出
- **投资分析**：查看股东投资占比和分红历史

### 4. 投资管理

- **添加股东**：在投资管理页面点击"添加股东"按钮
- **记录分红**：在分红记录部分添加分红记录
- **查看投资指标**：查看投资回报率、年化收益率等核心指标

## 功能演示

### 主界面

![主界面](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electron%20finance%20app%20dashboard%20with%20charts%20and%20tables&image_size=landscape_16_9)

### 图表分析

![图表分析](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=finance%20charts%20dashboard%20with%20pie%20chart%20and%20line%20charts&image_size=landscape_16_9)

### 投资管理

![投资管理](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=investment%20management%20interface%20with%20investors%20table%20and%20dividend%20records&image_size=landscape_16_9)

## 贡献指南

### 如何贡献

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开 Pull Request

### 开发规范

- 代码风格：保持一致的代码风格
- 测试：为新功能添加测试用例
- 文档：更新相关文档
- 提交信息：使用清晰的提交信息

## 许可证

MIT License
