# 2026DZ - 对账应用

一个用于数据对账和分析的 Electron 应用程序。

## 功能特性

- 数据导入和导出
- 数据对账和匹配
- 图表可视化分析
- 响应式界面设计

## 技术栈

- Electron
- HTML/CSS/JavaScript
- Chart.js（图表库）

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
- Electron 20+

## 项目结构

```
2026DZ/
├── src/                  # 源代码
│   ├── app.js            # 应用主逻辑
│   ├── charts.js         # 图表功能
│   ├── data.js           # 数据处理
│   └── ui.js             # 界面交互
├── index.html            # 主页面
├── main.js               # Electron 主进程
├── preload.js            # 预加载脚本
├── package.json          # 项目配置
├── .gitignore            # Git 忽略文件
└── README.md             # 项目说明
```

## 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目。

## 许可证

MIT License
