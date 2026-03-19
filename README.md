# Happy Worker Android App

工作日志应用，支持每日记录、统计分析和数据导出。

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建 APK

```bash
# 构建调试版 APK
npm run apk:debug

# 构建发布版 APK
npm run apk:release
```

APK 输出位置: `android/app/build/outputs/apk/debug/` 或 `release/`

## 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run test` | 运行单元测试 |
| `npm run test:ui` | 运行测试（UI 模式） |
| `npm run test:coverage` | 生成测试覆盖率报告 |
| `npm run apk:debug` | 构建调试版 APK |
| `npm run apk:release` | 构建发布版 APK |

## 技术栈

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Radix UI
- Recharts
- Capacitor (Android)
- Vitest

## 目录结构

```
src/
├── app/           # 应用组件和页面
├── imports/       # 导入的数据
├── styles/       # 全局样式
└── main.tsx      # 入口文件
```
