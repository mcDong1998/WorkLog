# Happy Worker - 每日工作复盘 App

一款面向个人工作者的每日记录复盘工具，通过结构化的数据收集和可视化分析，帮助用户更好地了解自己的工作状态，发现规律，提升效率。

## 主要功能

### 每日复盘问卷
通过 5 个核心问题进行结构化记录：
- **项目工作记录**：选择参与项目，填写工作内容、进度、产出
- **协调沟通记录**：记录非项目沟通及时间浪费情况
- **学习记录**：记录长线学习项目的进展
- **明天目标**：规划明日工作目标
- **工作感受**：选择今日工作感受（充实/还好/一般/欠佳）

### 随手记
快速记录工作所思所想，支持创建、编辑、删除和搜索笔记。

### 数据可视化
- **心情趋势**：查看近 30 天心情状态变化趋势和统计
- **项目进度**：项目管理与进度追踪，支持甘特图展示
- **学习进度**：长线学习项目的进度追踪

### 设置功能
- 提醒时间设置（仅工作日）
- 项目库管理
- 数据导出（JSON 格式）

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

---

## 安装为 Android App

### 环境要求

| 工具 | 版本要求 |
|------|---------|
| Node.js | 18+ |
| Java JDK | 17 (推荐 Amazon Corretto 17) |
| Android SDK | API 33+ |
| Gradle | 8.x |

### 环境配置步骤

1. **安装 Java JDK 17**
   ```bash
   # Windows: 下载 Amazon Corretto 17 或 Oracle JDK 17
   # macOS: brew install openjdk@17
   # Linux: sudo apt install openjdk-17-jdk
   ```

2. **安装 Android SDK**
   - 下载 [Android Studio](https://developer.android.com/studio) 或 [command-line tools](https://developer.android.com/studio#command-line-tools)
   - 安装 SDK Platform API 33+
   - 安装 Build Tools

3. **配置环境变量**
   ```bash
   # 添加到系统环境变量
   ANDROID_HOME=C:\Users\你的用户名\AppData\Local\Android\Sdk
   # macOS/Linux:
   # export ANDROID_HOME=$HOME/Android/Sdk
   # export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin
   ```

### 构建 APK

```bash
# 同步 Web 资源到 Android 项目
npm run cap:sync

# 构建调试版 APK
npm run apk:debug

# 或一步完成构建
npm run build:apk
```

APK 输出位置: `android/app/build/outputs/apk/debug/`

### 首次配置 App 信息

构建前可自定义以下内容：

| 配置项 | 文件位置 |
|--------|---------|
| App 名称 | `android/app/src/main/res/values/strings.xml` |
| App 图标 | `android/app/src/main/res/mipmap-*` |
| 包名 (Bundle ID) | `android/app/build.gradle` 中的 `applicationId` |
| 版本号 | `android/app/build.gradle` 中的 `versionCode` 和 `versionName` |

---

## 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run test` | 运行单元测试 |
| `npm run test:ui` | 运行测试（UI 模式） |
| `npm run test:coverage` | 生成测试覆盖率报告 |
| `npm run cap:sync` | 同步 Web 资源到 Android |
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
