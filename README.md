# 🎴 Splendor 璀璨宝石 - Cross-Platform

[中文](#-中文说明) | [English](#-splendor---cross-platform)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20Android-blue)](https://github.com)
[![Size](https://img.shields.io/badge/Size-%3C200KB-green)](https://github.com)

A feature-rich cross-platform Splendor board game built with HTML5, CSS3, and vanilla JavaScript. Play directly in your browser or package as an Android APK.

![Splendor Preview](docs/preview.png)

## ✨ Features

### 🎮 Game Modes
- **Single Player**: Play against AI opponent
- **Two Player Local**: Share device and take turns

### 🎨 Themes & Skins
- **Classic Theme**: Retro European style
- **Minimal Theme**: Modern flat design
- **Skin System**: Easy to add custom skins

### 📊 Statistics
- Win/Loss records
- Average winning rounds
- Highest prestige tracking

### 📱 Cross-Platform
- **Web**: Runs in any modern browser
- **Android**: Package as APK with Cordova
- **Responsive**: Landscape mode optimized

## 🚀 Quick Start

### Play in Browser
```bash
# Option 1: Direct open
# Just double-click index.html

# Option 2: Local server
npm install
npm start
# Visit http://localhost:8080
```

### Build Android APK
```bash
# Install Cordova
npm install -g cordova

# Create project
cordova create splendor-game com.splendor.game Splendor
cd splendor-game

# Copy www files from this project

# Add platform and build
cordova platform add android
cordova build android --release
```

## 🎯 Game Rules

### Basic Rules
1. **Take Gems**:
   - Take 3 different colored gems
   - Take 2 gems of the same color (if ≥4 remain)
   - Take 1 gold gem (wildcard)

2. **Buy Development Cards**:
   - Pay the cost in gems
   - Card bonuses discount future purchases
   - Gold can substitute any gem

3. **Reserve Cards**:
   - Spend 1 gold to reserve a card
   - Maximum 3 reserved cards
   - Priority when buying reserved cards

4. **Noble Visits**:
   - Automatically claimed when conditions met
   - Each noble gives +3 prestige points
   - First to 15 points wins

### Victory
- Reach 15+ prestige points
- Complete the round (all players get equal turns)
- Highest prestige wins

## 📁 Project Structure

```
splendor-game/
├── index.html              # Main HTML file
├── css/
│   └── style.css           # Styles & themes
├── js/
│   ├── splendorRules.js    # Game rules engine
│   ├── splendorUI.js       # UI rendering
│   ├── splendorAI.js       # AI logic
│   └── splendorScore.js    # Statistics
├── skin/
│   ├── template/           # Skin templates
│   ├── classic/            # Classic skin
│   └── minimal/            # Minimal skin
├── package.json            # NPM config
├── cordova.config.xml      # Android config
├── README.md               # This file
└── .gitignore              # Git ignore
```

## 🛠️ Tech Stack

- **Frontend**: HTML5 + ES6 JavaScript + CSS3
- **No Framework**: Pure vanilla JS
- **Cross-Platform**: Cordova compatible
- **Storage**: localStorage / Cordova Storage

## 📊 Performance

| Metric | Target | Actual |
|--------|--------|--------|
| Code Size | ≤200KB | ~100KB |
| Gem Render | ≤200ms | ~50ms |
| AI Response | ≤1s | ~800ms |
| Memory | ≤120MB | ~70MB |

## 🔧 Configuration

### Cordova Config
```xml
<preference name="Orientation" value="landscape" />
<preference name="android-minSdkVersion" value="26" />
<preference name="android-targetSdkVersion" value="33" />
```

### Permissions
- Storage only (for saving game data)
- No ads, no privacy collection

## 📦 Release

### Version 1.0.0 (Current)
- ✅ Complete Splendor rules
- ✅ Single & Two player modes
- ✅ AI opponent
- ✅ Classic & Minimal themes
- ✅ Statistics tracking
- ✅ Player cards preview

## 📄 License

MIT License

---

# 🎴 Splendor 璀璨宝石 - 中文说明

[English](#-splendor---cross-platform) | [中文](#-中文说明)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20Android-blue)](https://github.com)
[![Size](https://img.shields.io/badge/Size-%3C200KB-green)](https://github.com)

一款功能完整的跨平台璀璨宝石桌游复刻版，使用 HTML5、CSS3 和原生 JavaScript 开发。可直接在浏览器中运行，也可打包为安卓 APK。

## ✨ 功能特性

### 🎮 游戏模式
- **单人模式**：与 AI 对手对战
- **双人同屏**：共享设备轮流摸牌

### 🎨 主题皮肤
- **经典主题**：复古欧式风格
- **极简主题**：现代扁平化设计
- **皮肤系统**：轻松添加自定义皮肤

### 📊 数据统计
- 胜负记录
- 平均获胜回合数
- 最高声望点追踪

### 📱 跨平台
- **网页端**：任何现代浏览器均可运行
- **安卓端**：使用 Cordova 打包为 APK
- **响应式**：横屏模式优化

## 🚀 快速开始

### 网页端运行
```bash
# 方式 1：直接打开
# 双击 index.html 即可

# 方式 2：本地服务器
npm install
npm start
# 访问 http://localhost:8080
```

### 打包安卓 APK
```bash
# 安装 Cordova
npm install -g cordova

# 创建项目
cordova create splendor-game com.splendor.game Splendor
cd splendor-game

# 复制本项目 www 文件

# 添加平台并构建
cordova platform add android
cordova build android --release
```

## 🎯 游戏规则

### 基础规则
1. **拿取宝石**：
   - 拿 3 个不同颜色的宝石
   - 拿 2 个相同颜色的宝石（剩余≥4 个时）
   - 拿 1 个黄金宝石（万能）

2. **购买开发卡**：
   - 支付对应宝石消耗
   - 卡牌产出可抵扣后续消耗
   - 黄金可替代任意宝石

3. **预留卡牌**：
   - 花费 1 黄金预留卡牌
   - 最多预留 3 张
   - 购买预留卡优先

4. **贵族拜访**：
   - 满足条件自动领取
   - 每张贵族卡 +3 声望点
   - 先达到 15 点者获胜

### 胜利条件
- 达到 15+ 声望点
- 完成当前回合（所有玩家回合数相同）
- 声望点高者获胜

## 📁 项目结构

```
splendor-game/
├── index.html              # 主页面
├── css/
│   └── style.css           # 样式和主题
├── js/
│   ├── splendorRules.js    # 游戏规则引擎
│   ├── splendorUI.js       # UI 渲染
│   ├── splendorAI.js       # AI 逻辑
│   └── splendorScore.js    # 数据统计
├── skin/
│   ├── template/           # 皮肤模板
│   ├── classic/            # 经典皮肤
│   └── minimal/            # 极简皮肤
├── package.json            # NPM 配置
├── cordova.config.xml      # 安卓配置
├── README.md               # 本文件
└── .gitignore              # Git 忽略
```

## 🛠️ 技术栈

- **前端**：HTML5 + ES6 JavaScript + CSS3
- **无框架**：纯原生 JS
- **跨平台**：兼容 Cordova
- **存储**：localStorage / Cordova Storage

## 📊 性能指标

| 指标 | 目标 | 实际 |
|------|------|------|
| 代码体积 | ≤200KB | ~100KB |
| 宝石渲染 | ≤200ms | ~50ms |
| AI 响应 | ≤1s | ~800ms |
| 内存占用 | ≤120MB | ~70MB |

## 🔧 配置说明

### Cordova 配置
```xml
<preference name="Orientation" value="landscape" />
<preference name="android-minSdkVersion" value="26" />
<preference name="android-targetSdkVersion" value="33" />
```

### 权限说明
- 仅存储权限（保存游戏数据）
- 无广告、无隐私采集

## 📦 版本发布

### v1.0.0（当前版本）
- ✅ 完整璀璨宝石规则
- ✅ 单人/双人模式
- ✅ AI 对手
- ✅ 经典/极简主题
- ✅ 数据统计系统
- ✅ 玩家卡牌预览

## 📄 许可证

MIT 许可证

---

<div align="center">

**Made with ❤️ for Splendor lovers everywhere**

[⬆ Back to top](#-splendor-璀璨宝石---cross-platform)

</div>
