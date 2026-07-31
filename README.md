# 我的工作台 · 行测备考版

> 一款专为公务员考试行测备考设计的手机端个人效率 App，帮助考生科学管理刷题数据、追踪正确率趋势、定位薄弱知识点。

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React Native | 0.76 | 跨平台 UI 框架 |
| Expo SDK | 52 | 开发/构建工具链 |
| expo-sqlite | 14 | 本地 SQLite 数据库 |
| react-native-svg | 15.8 | SVG 图表绘制（雷达图/折线图/环形进度条） |
| React Navigation | 6 | 底部 Tab + 堆栈导航 |
| Reanimated | 3 | 流畅动画 |
| AsyncStorage | 1.23 | 主题偏好持久化 |

## 功能模块

### 1. 智能仪表盘（首页）
- 日期 + 星期 + 智能问候语（根据时段自动切换）
- **今日总览卡片**：学习时长、做题量、正确率（环形进度条）、目标完成进度
- **学科速览区**：五学科横向滚动卡片，正确率颜色标识（🟢≥70% / 🟡50-70% / 🔴<50%）
- **快捷操作栏**：记录练习 / 全部数据 / 专注计时
- 今日专注统计（时长 + 次数）

### 2. 行测工作台（核心）
- **五大专项看板**：言语理解 / 图形推理 / 逻辑判断 / 数量关系 / 资料分析，顶部 Tab 可切换
- **总廓区域**：累计做题量、平均正确率（环形进度条）、最高连续正确数
- **今日概括**：今日学习时长、做题数、正确率，标注较昨日变化趋势（↑/↓）
- **今日任务进度条**：显示"已完成 X / 目标 Y 题"，完成时触发🎉庆祝动画
- **薄弱点提示**：自动标注正确率低于 55% 的知识点标签
- **数据录入**：悬浮"+ 记录练习"按钮 → 半屏表单，字段含做题数/正确数/用时/知识点标签
- **批量补录**：在「我的」页面提供"补录历史数据"入口

### 3. 数据看板
- **五维正确率雷达图**：直观对比各学科强弱
- **近 30 天趋势折线图**：可切换"正确率趋势"和"做题量趋势"
- **历史记录列表**：按日期倒序，显示日期/学科/做题量/正确数/正确率/用时

### 4. 专注时钟（番茄钟）
- 25 分钟专注 / 5 分钟休息
- 圆环倒计时动画，支持暂停/继续/重置/跳过
- 专注结束后自动记录日志

### 5. 数据管理
- 所有数据本地 SQLite 存储，无需注册登录
- JSON 格式一键导出（系统分享面板）
- JSON 文件导入恢复（追加模式，不覆盖现有数据）
- 支持深色/浅色/跟随系统三种主题

## 安装与运行

### 环境要求
- Node.js ≥ 18
- npm 或 yarn
- Expo CLI（全局安装或通过 npx）
- Android Studio（Android 模拟器）或 Xcode（iOS 模拟器，仅 macOS）
- 或安装 [Expo Go](https://expo.dev/go) App 在真机调试

### 安装依赖

```bash
cd my-workbench
npm install --legacy-peer-deps
```

### 启动开发服务器

```bash
npx expo start
```

启动后会显示二维码和选项：
- 按 `a` — 在 Android 模拟器中打开
- 按 `i` — 在 iOS 模拟器中打开（需 macOS + Xcode）
- 用 **Expo Go** App 扫码 — 在真机上运行

### 运行在真机

1. 手机安装 Expo Go（Android / iOS 均可）
2. 确保手机和电脑在同一 Wi-Fi 网络
3. 扫描终端中的二维码

## 构建打包

### EAS Build（推荐）

```bash
# 安装 EAS CLI
npm install -g eas-cli

# 登录 Expo 账号
eas login

# 配置项目
eas build:configure

# 构建 Android APK（预览版，直接安装）
eas build --platform android --profile preview

# 构建 Android App Bundle（上架 Google Play）
eas build --platform android --profile production

# 构建 iOS（需 Apple Developer 账号）
eas build --platform ios --profile preview
```

在 `app.json` 中已配置 `expo.extra.eas.projectId`，如需正式构建请在项目根目录创建 `eas.json`：

```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "preview": {
      "android": { "buildType": "apk" }
    },
    "production": {
      "android": { "buildType": "app-bundle" }
    }
  }
}
```

### 本地构建（需要原生开发环境）

```bash
# 生成原生项目
npx expo prebuild --platform android

# Android 构建
cd android
./gradlew assembleRelease   # 生成 APK
./gradlew bundleRelease     # 生成 AAB

# APK 输出路径
# android/app/build/outputs/apk/release/app-release.apk
```

## 项目结构

```
my-workbench/
├── App.js                          # 入口：数据库初始化 + 示例数据 + 主题 + 导航
├── app.json                        # Expo 配置
├── package.json                    # 依赖管理
├── babel.config.js                 # Babel 配置
├── metro.config.js                 # Metro 打包配置
├── assets/                         # 图标与启动屏资源
└── src/
    ├── theme/
    │   ├── colors.js               # 深色/浅色主题配色（含正确率专用色）
    │   ├── typography.js           # 字体层级 + 间距 + 圆角 + 动画
    │   └── ThemeContext.js         # 主题上下文（dark/light/system）
    ├── utils/
    │   ├── constants.js            # 五大学科 + 预设标签 + 正确率颜色 + 每日目标
    │   ├── helpers.js              # 日期/正确率/趋势/时长等工具函数
    │   ├── backup.js               # JSON 导入/导出
    │   └── seedData.js             # 示例数据生成（近 30 天五学科刷题记录）
    ├── storage/
    │   ├── database.js             # SQLite 初始化 + 建表 + 预设标签写入
    │   ├── studyRepository.js      # 学习记录 CRUD + 统计 + 趋势 + 薄弱点分析
    │   ├── tagRepository.js        # 知识点标签管理
    │   ├── pomodoroRepository.js   # 番茄钟日志
    │   └── settingsRepository.js   # 设置（每日目标等 key-value 存储）
    ├── components/
    │   ├── RingProgress.js         # 环形进度条（Reanimated 动画）
    │   ├── RadarChart.js           # 五维雷达图（SVG 绘制）
    │   ├── TrendChart.js           # 趋势折线图（SVG 绘制，可切换正确率/做题量）
    │   ├── GreetingHeader.js       # 日期 + 问候语
    │   ├── QuickActionBar.js       # 快捷操作栏（3 个按钮）
    │   ├── TodayOverviewCard.js    # 今日总览卡片（环形正确率 + 统计 + 进度条）
    │   ├── SubjectQuickView.js     # 学科速览（横向滚动卡片）
    │   ├── SubjectTabBar.js        # 学科 Tab 切换栏
    │   ├── SubjectBoard.js         # 学科看板（总廓 + 今日 + 进度 + 薄弱点）
    │   ├── RecordFormModal.js      # 记录练习表单（半屏弹窗）
    │   ├── WeakPointTags.js        # 薄弱知识点标签
    │   ├── ProgressBar.js          # 进度条（含完成庆祝动画）
    │   ├── StatCard.js             # 统计卡片
    │   ├── PomodoroTimer.js        # 番茄钟计时器
    │   └── EmptyState.js           # 空状态占位
    ├── screens/
    │   ├── DashboardScreen.js      # 仪表盘
    │   ├── StudyWorkbenchScreen.js # 行测工作台
    │   ├── DataDashboardScreen.js  # 数据看板
    │   ├── PomodoroScreen.js       # 番茄钟
    │   ├── ProfileScreen.js        # 我的（设置/目标/导入导出）
    │   └── BatchEntryScreen.js     # 补录历史数据
    └── navigation/
        └── AppNavigator.js         # 底部 4 Tab + 堆栈导航
```

## 数据模型

### SQLite 表结构

```sql
-- 学习记录
CREATE TABLE study_records (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  subject          TEXT NOT NULL,      -- verbal/graphical/logical/quantitative/data_analysis
  question_count   INTEGER NOT NULL,
  correct_count    INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  knowledge_tag    TEXT,               -- 如 "中心理解"、"削弱题型"
  record_date      TEXT NOT NULL,      -- "YYYY-MM-DD"
  created_at       INTEGER NOT NULL
);

-- 番茄钟日志
CREATE TABLE pomodoro_logs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at       INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  type             TEXT NOT NULL DEFAULT 'focus'
);

-- 设置（key-value）
CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);

-- 知识点标签
CREATE TABLE knowledge_tags (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  subject TEXT NOT NULL,
  name    TEXT NOT NULL,
  UNIQUE(subject, name)
);
```

### 五大学科

| Key | 名称 | 简称 | 颜色 |
|-----|------|------|------|
| verbal | 言语理解 | 言语 | #4FACFE |
| graphical | 图形推理 | 图推 | #A78BFA |
| logical | 逻辑判断 | 逻辑 | #34D399 |
| quantitative | 数量关系 | 数量 | #FBBF24 |
| data_analysis | 资料分析 | 资料 | #F87171 |

### 预设知识点标签

- **言语理解**：中心理解 / 细节判断 / 语句排序 / 逻辑填空 / 片段阅读 / 标题填入
- **图形推理**：数量类 / 位置类 / 样式类 / 立体图形 / 图形折叠 / 截面图
- **逻辑判断**：削弱题型 / 加强题型 / 翻译推理 / 分析推理 / 日常结论 / 前提假设
- **数量关系**：工程问题 / 行程问题 / 利润问题 / 排列组合 / 概率问题 / 几何问题
- **资料分析**：增长率 / 比重 / 平均数 / 倍数 / 综合分析 / 简单计算

## 示例数据

首次启动时自动填充示例数据（近 30 天五学科刷题记录 + 5 条番茄钟日志），方便测试所有功能。每个学科每天 0-2 条记录，包含随机正确率、用时和知识点标签。

如需清空数据：进入「我的」→「清空数据」。

## 正确率颜色规则

| 正确率 | 颜色 | 色值 |
|--------|------|------|
| ≥ 70%  | 🟢 绿色 | #4CAF50 |
| 50%-70% | 🟡 黄色 | #FFC107 |
| < 50%  | 🔴 红色 | #F44336 |

## UI 设计

- **主色调**：深邃暗黑 `#1A1A1E` + 行测蓝 `#4FACFE`
- **底部导航**：4 个 Tab（仪表盘 / 行测工作台 / 数据看板 / 我的）
- **字体层级**：标题 18sp / 正文 15sp / 辅助 12sp
- **深色/浅色/跟随系统**三种主题，切换即时生效
- 数据更新带有微动画（环形进度、进度条、🎉庆祝动画）
- Haptic 触觉反馈

## 技术约束

- 所有数据默认本地 SQLite 存储，无需注册登录
- 正确数量 ≤ 做题数量（App 端自动校验）
- 录入日期非今天时，只更新累计数据，不影响今日数据
- 每日目标可在「我的」页面自定义
- 支持 iOS 和 Android 双平台
- Android 侧滑返回手势已启用

## License

MIT
