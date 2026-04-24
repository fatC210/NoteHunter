# 📋 NoteHunter 产品需求文档 (PRD)

**文档版本**：v1.3
**编写日期**：2026-04-24
**产品形态**：纯前端 Web 小游戏

---

## 一、产品概述

### 1.1 产品信息

| 项目 | 内容 |
| --- | --- |
| **产品名称** | NoteHunter |
| **产品 Slogan** | AI 驱动的节奏游戏，每一首都是独一无二 |
| **产品定位** | 基于 ElevenLabs AI 音乐生成能力的双玩法节奏游戏 |
| **目标平台** | 桌面端浏览器（键盘 + 鼠标） |
| **用户体系** | 无需登录，所有数据本地存储 |
| **商业模式** | 开源/自部署，用户自备 ElevenLabs API Key |

### 1.2 目标用户

| 用户群体 | 核心需求 |
| --- | --- |
| 休闲玩家 | 随时打开玩两把，操作简单 |
| 音游爱好者 | 追求高分、挑战更高难度关卡 |
| 音乐创作者 | 体验 AI 生成音乐，下载喜欢的曲目 |
| 学生/儿童 | 音乐节奏启蒙，识别五线谱 |

### 1.3 核心价值主张

1. **每一局都是新体验** —— AI 实时生成的独一无二的曲目
2. **双玩法覆盖** —— 键盘派（别踩白块）+ 鼠标派（五线谱捕手）
3. **无需注册** —— 纯本地游戏，数据私有，API Key 本地保存
4. **可收藏可下载** —— 喜欢的曲子可永久保存并导出 MP3

---

## 二、游戏玩法设计

### 2.1 玩法一：BlackBeat（黑键冲刺）

**操作方式**：键盘多键（按难度与关卡动态变化），支持自定义按键绑定

**玩法规则**：

- 屏幕分为 N 列（N = 当前关卡键数），黑色方块从顶部滚动下落
- 方块到达底部**击打区**时按下对应列的按键
- 判定结果：Perfect / Good / OK / Miss
- 无"漏一个就死"机制，**累计总分制**
- 乐曲结束后根据总分给出等级评价

### 2.1.1 难度与键数动态规则 ⭐

**核心规则**：玩法一的难度越大、关卡越深，所需键数越多。最多支持 **9 键**（左手 4 指 + 右手 4 指 + 一个拇指键，常用于空格位）。

**每个难度固定 10 关**，键数按如下规则在 10 关内从起始键数平滑递增到最高键数：

| 难度 | 起始键数 | 最高键数 | 推进节奏（Lv1 → Lv10） |
| --- | --- | --- | --- |
| **Easy** | 4 键 | 6 键 | 4→4→4→4→5→5→5→6→6→6 |
| **Hard** | 6 键 | 8 键 | 6→6→6→6→7→7→7→8→8→8 |
| **Expert** | 7 键 | 9 键 | 7→7→7→8→8→8→8→9→9→9 |

**各关键数完整映射表**：

| 关卡 | Easy | Hard | Expert |
| --- | --- | --- | --- |
| Lv1 | 4 | 6 | 7 |
| Lv2 | 4 | 6 | 7 |
| Lv3 | 4 | 6 | 7 |
| Lv4 | 4 | 6 | 8 |
| Lv5 | 5 | 7 | 8 |
| Lv6 | 5 | 7 | 8 |
| Lv7 | 5 | 7 | 8 |
| Lv8 | 6 | 8 | 9 |
| Lv9 | 6 | 8 | 9 |
| Lv10 | 6 | 8 | 9 |

**各键数推荐默认绑定**：

| 键数 | 默认按键 |
| --- | --- |
| 4 | `D F J K` |
| 5 | `D F Space J K` |
| 6 | `S D F J K L` |
| 7 | `S D F Space J K L` |
| 8 | `A S D F J K L ;` |
| 9 | `A S D F Space J K L ;` |

**键数与谱面密度关系**：键数越多，谱面密度也会**适度上调**（防止键数多但音符稀疏导致难度反而下降）。

**自定义按键**：玩家可在设置页为「每个难度 × 每种键数」组合自定义按键绑定，配置独立保存。

### 2.1.2 判定标准

| 判定 | 距击打区偏差 | 得分 | 连击 |
| --- | --- | --- | --- |
| **Perfect** | < 15px | 100 + combo × 10 | combo +1 |
| **Good** | < 35px | 60 + combo × 5 | combo +1 |
| **OK** | < 60px | 25 + combo × 2 | combo +1 |
| **Miss** | 漏按 / 按错 | 0 | combo 清零 |

### 2.2 玩法二：StaffCatcher（音阶捕手）

**操作方式**：鼠标点击

**玩法规则**：

- 界面底部固定横向五线谱
- 彩色音符圆圈从顶部掉落，落向五线谱的指定位置（线或间）
- 玩家在音符落入击打区时**鼠标点击**音符
- 不同位置的音符对应不同音高（C 大调音阶），命中时播放该音符
- 累计总分制，乐曲结束评级

**每个难度固定 10 关**，同一难度下谱面密度和速度随关卡略微递增。

### 2.2.1 难度与音符规则

| 难度 | 同时存在音符上限 | 音符下落速度 | 是否双音符（和弦） |
| --- | --- | --- | --- |
| Easy | 2 | 慢 | 否 |
| Hard | 4 | 中 | 偶尔 |
| Expert | 6 | 快 | 频繁 |

### 2.2.2 判定标准

| 判定 | 距目标偏差 | 得分 | 连击 |
| --- | --- | --- | --- |
| **Perfect** | < 25px | 100 + combo × 10 | combo +1 |
| **Good** | < 50px | 60 + combo × 5 | combo +1 |
| **OK** | < 80px | 25 + combo × 2 | combo +1 |
| **Miss** | 未点击 | 0 | combo 清零 |

### 2.3 通用评级系统

乐曲播放完毕后根据**准确率**给出等级（准确率 = 加权得分 / 理论满分）：

| 等级 | 准确率 | 视觉效果 |
| --- | --- | --- |
| **SSS** | ≥ 98% | 金色粒子 + 特殊音效 |
| **SS** | ≥ 93% | 金色 |
| **S** | ≥ 85% | 紫色 ⭐ 解锁下一关门槛 |
| **A** | ≥ 75% | 蓝色 |
| **B** | ≥ 60% | 绿色 |
| **C** | ≥ 40% | 灰色 |
| **D** | < 40% | 暗红 |

**中途退出规则**：若玩家未完成整首曲子中途退出，则本次游玩**不计等级、不计分**。

### 2.4 节奏同步方案

- 采用 **大致同步 / 固定 BPM** 方案
- 生成音乐时通过 prompt 指定 BPM
- 方块/音符按固定 BPM 节奏掉落
- 不做音频波形解析

**各难度默认 BPM**：

| 难度 | BPM | 掉落速度 | 谱面密度（基础） |
| --- | --- | --- | --- |
| Easy | 80 | 慢 | 低（每 2 拍 1 个） |
| Hard | 110 | 中 | 中（每拍 1 个） |
| Expert | 140 | 快 | 高（每拍 1-2 个） |

---

## 三、关卡系统

### 3.1 关卡结构 ⭐

**两种玩法 × 三个难度 × 每难度 10 关 = 总计 60 关**

```
BlackBeat 玩法
├─ Easy   (Lv1 - Lv10, 4→6键)
│  ├─ Lv1  (内置, 4键) ✓ 默认解锁
│  ├─ Lv2  (AI 生成, 4键) 🔒 需 Lv1 达 S+
│  ├─ ...
│  └─ Lv10 (AI 生成, 6键) 🔒 通关成就
├─ Hard   (Lv1 - Lv10, 6→8键)
└─ Expert (Lv1 - Lv10, 7→9键)

StaffCatcher 玩法
├─ Easy   (Lv1 - Lv10)
├─ Hard   (Lv1 - Lv10)
└─ Expert (Lv1 - Lv10)
```

### 3.2 关卡解锁规则

| 规则 | 说明 |
| --- | --- |
| 初始解锁 | 每个难度的 Lv1（共 6 首内置曲目） |
| 解锁条件 | 当前关卡达到 **S 级以上** 评级 |
| 解锁动作 | 点击"**下一关**"按钮 → 调用 ElevenLabs API 生成新曲 |
| 重玩刷分 | 已解锁关卡可无限次重玩，仅保留最高分/最高评级 |
| 跨玩法 | BlackBeat 的进度与 StaffCatcher **独立** |
| 通关定义 | 完成某难度的 Lv10 并达 S+（触发通关成就） |
| 上限 | **每个难度最多 10 关**，Lv10 通关后不再有"下一关"按钮，显示"🏆 已通关" |

### 3.3 内置曲目规格

| 曲目 | 玩法 | 难度 | 关卡 | 键数 | 时长 |
| --- | --- | --- | --- | --- | --- |
| 内置曲 1 | BlackBeat | Easy | Lv1 | 4 | 30s |
| 内置曲 2 | BlackBeat | Hard | Lv1 | 6 | 30s |
| 内置曲 3 | BlackBeat | Expert | Lv1 | 7 | 30s |
| 内置曲 4 | StaffCatcher | Easy | Lv1 | - | 30s |
| 内置曲 5 | StaffCatcher | Hard | Lv1 | - | 30s |
| 内置曲 6 | StaffCatcher | Expert | Lv1 | - | 30s |

内置曲目**也会出现在歌曲库中**，支持下载。

### 3.4 AI 生成曲目规格

- **时长**：玩家可选 30s / 60s / 90s
- **风格选择**：Pop / Classical / Electronic / Jazz / 8-bit / Anime / Random
- **BPM**：按选定难度自动匹配（玩家不可调）
- **键数**（仅 BlackBeat）：按当前关卡自动匹配（见 2.1.1 映射表）
- **命名规则**：`{风格}_{模式}_{难度}_Lv{关卡号}_{时间戳}`，玩家可手动重命名

### 3.5 进度展示

**关卡选择页**展示当前难度下 10 关的进度卡片：

```
┌───────────────────────────────────────────┐
│ BlackBeat · Expert                        │
│ 进度: 3/10 已解锁                         │
├───────────────────────────────────────────┤
│ [Lv1 ✓ SSS · 7键]  [Lv2 ✓ S · 7键]        │
│ [Lv3 ✓ A · 7键]    [Lv4 🔒 8键]           │
│ [Lv5 🔒 8键]        [Lv6 🔒 8键]           │
│ [Lv7 🔒 8键]        [Lv8 🔒 9键]           │
│ [Lv9 🔒 9键]        [Lv10 🔒 9键]          │
└───────────────────────────────────────────┘
```

- ✓ 已通过，显示最高评级
- 🔒 未解锁，显示所需键数（Staff 模式不显示键数）
- 当前可挑战的下一关按钮高亮（显示"🎵 生成下一关"）

---

## 四、ElevenLabs API 集成

### 4.1 使用的 API

| API | 用途 | 调用时机 |
| --- | --- | --- |
| **Music API** | 生成背景音乐 | 玩家点击"下一关" |
| **Sound Effects API** | 生成独特打击音效 | 首次启动时批量生成（可选，降级用内置） |

### 4.2 固定音效（不走 API）

以下音效为**内置 MP3**，不调用 API：

- Perfect / Good / OK / Miss 命中音
- Combo 连击升级音（10/20/30 combo）
- Game Over 结算音
- UI 点击音
- 倒计时 3-2-1 音
- 通关成就音（Lv10 达成）

### 4.3 API 调用流程

```
玩家点击"下一关" / 选择风格
        ↓
显示"🎵 正在生成音乐…"加载页
        ↓
调用 ElevenLabs Music API
  - prompt: 风格 + 难度 BPM + 时长
  - 例: "upbeat electronic, 110 BPM, 30 seconds"
        ↓
接收音频 Blob
        ↓
存入 IndexedDB（含元数据 + 谱面）
        ↓
自动加载并进入关卡
```

### 4.4 API Key 管理

| 要点 | 实现 |
| --- | --- |
| 输入方式 | 密码模式（`<input type="password">`） |
| 保存时机 | 输入框失去焦点自动保存 |
| 验证方式 | 失焦时发起一次轻量 API 请求验证 Key 是否有效 |
| 验证反馈 | ✅ 有效 / ❌ 无效（附错误提示） |
| 存储位置 | `localStorage`（key: `notehunter_api_key`） |
| 无 Key 状态 | 仅可游玩 6 首内置曲目，"下一关"按钮禁用并提示 |

### 4.5 错误处理

| 场景 | 处理 |
| --- | --- |
| API Key 无效 | 弹窗提示 + 跳转设置页 |
| 网络失败 | Toast 提示 + 重试按钮 |
| 配额用尽 | 提示检查 ElevenLabs 账户 |
| 生成超时（> 60s） | 取消请求 + 提示重试 |

---

## 五、数据存储设计

### 5.1 存储介质分工

| 数据类型 | 存储介质 | 理由 |
| --- | --- | --- |
| API Key | localStorage | 小数据，读写频繁 |
| 游戏设置（主题、按键绑定、音量） | localStorage | 小数据 |
| 关卡进度 / 最高分 / 成就 | localStorage | 结构化小数据 |
| 生成的歌曲 MP3 | IndexedDB | 二进制大文件 |
| 歌曲元数据 + 谱面 | IndexedDB | 与音频关联 |

### 5.2 数据结构

**localStorage 结构**：

```jsx
{
  "notehunter_api_key": "sk_xxx...",
  "notehunter_settings": {
    "theme": "dark-neon",
    "masterVolume": 0.8,
    "sfxVolume": 1.0,
    "musicVolume": 0.7,
    // 按键绑定按 (难度, 键数) 二维存储
    "keyBindings": {
      "easy_4":   ["KeyD", "KeyF", "KeyJ", "KeyK"],
      "easy_5":   ["KeyD", "KeyF", "Space", "KeyJ", "KeyK"],
      "easy_6":   ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"],
      "hard_6":   ["KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL"],
      "hard_7":   ["KeyS", "KeyD", "KeyF", "Space", "KeyJ", "KeyK", "KeyL"],
      "hard_8":   ["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon"],
      "expert_7": ["KeyS", "KeyD", "KeyF", "Space", "KeyJ", "KeyK", "KeyL"],
      "expert_8": ["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon"],
      "expert_9": ["KeyA", "KeyS", "KeyD", "KeyF", "Space", "KeyJ", "KeyK", "KeyL", "Semicolon"]
    }
  },
  "notehunter_progress": {
    "blackbeat": {
      "easy":   {
        "unlockedLevel": 3,           // 最大 10
        "completed": false,           // Lv10 达 S+ 后为 true
        "scores": {
          "1": { "score": 9800, "grade": "SSS" },
          "2": { "score": 8500, "grade": "S" },
          "3": { "score": 7200, "grade": "A" }
        }
      },
      "hard":   { "unlockedLevel": 1, "completed": false, "scores": {} },
      "expert": { "unlockedLevel": 1, "completed": false, "scores": {} }
    },
    "staffcatcher": { /* 同上结构 */ }
  },
  "notehunter_achievements": {
    "firstPerfect": true,
    "clear_easy_blackbeat": false,    // 通关 Lv10 解锁
    "clear_hard_blackbeat": false,
    "clear_expert_blackbeat": false,
    "clear_easy_staffcatcher": false,
    "clear_hard_staffcatcher": false,
    "clear_expert_staffcatcher": false,
    "allClear": false                 // 六条线全部通关
  }
}
```

**IndexedDB 结构**（数据库名 `NoteHunterDB`）：

**Object Store: `songs`**

```jsx
{
  id: "uuid-xxx",
  name: "Electronic_Hard_Lv2_001",
  mode: "blackbeat",            // blackbeat | staffcatcher
  difficulty: "hard",           // easy | hard | expert
  level: 2,                     // 1 - 10
  keyCount: 6,                  // 仅 blackbeat 有效
  style: "electronic",
  bpm: 110,
  duration: 30,
  audioBlob: Blob,
  beatmap: [/* 谱面数据 */],
  createdAt: 1714000000000,
  isBuiltIn: false,
  playCount: 5,
  bestScore: 9800,
  bestGrade: "SS"
}
```

### 5.3 数据操作能力

| 操作 | 入口 | 实现 |
| --- | --- | --- |
| 保存歌曲 | 自动（生成后） | IndexedDB put |
| 删除歌曲 | 歌曲库列表按钮 | 二次确认 |
| 重命名歌曲 | 歌曲库列表双击名称 | inline 编辑 |
| 下载歌曲 | 歌曲库列表下载按钮 | Blob → createObjectURL → a.download |
| 清除所有数据 | 设置页"重置"按钮 | 二次确认，清空 localStorage + IndexedDB |

---

## 六、界面与交互设计

### 6.1 页面结构

```
┌─────────────────────────────────────────┐
│ 1. 主菜单 (Main Menu)                    │
│    ├─ BlackBeat 入口                     │
│    ├─ StaffCatcher 入口                  │
│    ├─ 歌曲库                             │
│    ├─ 设置                               │
│    └─ 帮助                               │
├─────────────────────────────────────────┤
│ 2. 关卡选择页 (Level Select)             │
│    ├─ 难度切换 Tab (Easy/Hard/Expert)   │
│    ├─ 进度条 (x / 10)                    │
│    ├─ 10 宫格关卡卡片                    │
│    │   ├─ Lv1: ✓ SSS · 7键              │
│    │   ├─ Lv2: ✓ S · 7键                │
│    │   └─ Lv3-10: 🔒                    │
│    └─ [🎵 生成下一关] 按钮（可用时高亮）  │
│        或 [🏆 已通关] 提示（Lv10 完成）  │
├─────────────────────────────────────────┤
│ 3. 风格选择页（点击"下一关"时弹出）        │
│    └─ Pop/Classical/.../Random           │
│       + 时长选择 30/60/90s               │
├─────────────────────────────────────────┤
│ 4. 游戏加载页（调用 API 时）              │
│    └─ "🎵 AI 正在谱写你的专属乐章…"       │
├─────────────────────────────────────────┤
│ 5. 游戏界面 (Gameplay)                   │
│    ├─ HUD: 分数/连击/进度条              │
│    ├─ 谱面区（N 列动态生成）              │
│    └─ 暂停按钮                           │
├─────────────────────────────────────────┤
│ 6. 结算页 (Result)                       │
│    ├─ 等级徽章                           │
│    ├─ 分数/Perfect/Good/OK/Miss 统计     │
│    ├─ 新纪录提示 / 通关提示（Lv10）      │
│    └─ [重玩] [下一关/已通关] [返回]      │
├─────────────────────────────────────────┤
│ 7. 歌曲库 (Song Library)                 │
│    ├─ 列表: 名称/风格/难度/关卡/键数/分数│
│    ├─ 搜索 & 筛选                        │
│    └─ 操作: 播放/下载/重命名/删除        │
├─────────────────────────────────────────┤
│ 8. 设置 (Settings)                       │
│    ├─ API Key 输入（密码模式）           │
│    ├─ 主题切换                           │
│    ├─ 音量滑块 (主/音效/音乐)            │
│    ├─ 按键绑定（按 难度+键数 分组配置）   │
│    └─ 清除所有数据                       │
├─────────────────────────────────────────┤
│ 9. 帮助 (Help)                           │
│    ├─ 玩法 1 操作说明（含键数动态规则）   │
│    ├─ 玩法 2 操作说明                    │
│    ├─ 评级规则                           │
│    └─ ElevenLabs API Key 获取指引        │
└─────────────────────────────────────────┘
```

### 6.2 主题系统

提供 **4 种主题**：

| 主题 | 主色调 | 氛围 |
| --- | --- | --- |
| Dark Neon（默认） | 紫色 + 粉色霓虹 | 赛博、未来感 |
| Light Minimal | 白底 + 蓝灰 | 清新、日常 |
| Cyber Punk | 绿 + 品红 | 硬核科技 |
| Anime Pastel | 粉蓝马卡龙 | 治愈、日系 |

主题切换通过 CSS 变量实现，即时生效无需刷新。

### 6.3 按键自定义

**设置页 → 按键绑定**：

- 二级选择器：先选**难度**（Easy/Hard/Expert），再选**键数**（仅显示该难度下可能出现的键数）
    - Easy: 4 / 5 / 6
    - Hard: 6 / 7 / 8
    - Expert: 7 / 8 / 9
- 每个按键显示当前绑定，点击后进入"按下任意键"录制模式
- 冲突检测（同一组配置内不允许两列绑定同一键）
- 支持"恢复默认"按钮

---

## 七、技术方案

### 7.1 技术栈

| 类别 | 选型 |
| --- | --- |
| 构建工具 | **Vite** |
| UI 框架 | **React 18** |
| 语言 | TypeScript |
| 路由 | React Router v6（Hash 模式） |
| 状态管理 | Zustand（轻量，适合本项目规模） |
| 样式方案 | CSS Modules + CSS 变量（主题切换） |
| 渲染方案 | StaffCatcher 用 Canvas 2D；BlackBeat 用 React 组件 + requestAnimationFrame |
| 数据库 | IndexedDB（封装 idb 库） |
| HTTP | 原生 fetch |
| 代码编辑器 | Zed（用户偏好） |
| 部署方式 | 静态托管（用户自行部署） |

### 7.2 项目结构

```
notehunter/
├─ index.html
├─ vite.config.ts
├─ package.json
├─ tsconfig.json
├─ public/
│  ├─ audio/                      # 固定音效
│  │  ├─ perfect.mp3
│  │  ├─ good.mp3
│  │  ├─ ok.mp3
│  │  ├─ miss.mp3
│  │  └─ ...
│  └─ builtin-songs/              # 6 首内置歌曲
│     ├─ blackbeat-easy-1.mp3
│     └─ ...
└─ src/
   ├─ main.tsx
   ├─ App.tsx
   ├─ constants.ts
   ├─ stores/
   │  ├─ useSettingsStore.ts
   │  ├─ useProgressStore.ts
   │  └─ useAudioStore.ts
   ├─ api/
   │  └─ elevenlabs.ts
   ├─ db/
   │  └─ songDB.ts
   ├─ engine/
   │  ├─ audioEngine.ts
   │  ├─ beatmapGenerator.ts
   │  └─ judgeEngine.ts
   ├─ games/
   │  ├─ blackbeat/
   │  │  ├─ BlackBeatGame.tsx
   │  │  ├─ Lane.tsx
   │  │  ├─ Tile.tsx
   │  │  └─ useBlackBeatLoop.ts
   │  └─ staffcatcher/
   │     ├─ StaffCatcherGame.tsx
   │     └─ useCanvasRenderer.ts
   ├─ pages/
   │  ├─ MenuPage.tsx
   │  ├─ LevelSelectPage.tsx
   │  ├─ GamePage.tsx
   │  ├─ ResultPage.tsx
   │  ├─ SongLibraryPage.tsx
   │  ├─ SettingsPage.tsx
   │  └─ HelpPage.tsx
   ├─ components/
   │  ├─ Modal.tsx
   │  ├─ Toast.tsx
   │  ├─ KeyBindingEditor.tsx
   │  ├─ GradeBadge.tsx
   │  ├─ LevelCard.tsx
   │  └─ LoadingScreen.tsx
   ├─ hooks/
   │  ├─ useKeyboard.ts
   │  ├─ useGameLoop.ts
   │  └─ useElevenLabs.ts
   ├─ styles/
   │  ├─ themes.css
   │  ├─ globals.css
   │  └─ *.module.css
   └─ utils/
      ├─ keyCountResolver.ts
      ├─ gradeCalculator.ts
      └─ helpers.ts
```

### 7.3 核心模块说明

**键数解析器（keyCountResolver.ts）** —— 10 关固定映射版本：

```tsx
// 每个难度的 10 关键数映射表
const KEY_COUNT_TABLE: Record<Difficulty, readonly number[]> = {
  easy:   [4, 4, 4, 4, 5, 5, 5, 6, 6, 6],
  hard:   [6, 6, 6, 6, 7, 7, 7, 8, 8, 8],
  expert: [7, 7, 7, 8, 8, 8, 8, 9, 9, 9],
};

export const MAX_LEVEL = 10;

export function resolveKeyCount(
  difficulty: Difficulty,
  level: number
): number {
  if (level < 1 || level > MAX_LEVEL) {
    throw new Error(`Invalid level: ${level}. Must be 1-${MAX_LEVEL}`);
  }
  return KEY_COUNT_TABLE[difficulty][level - 1];
}
```

**谱面生成器（beatmapGenerator.ts）**：

- 输入：音频时长、BPM、难度、玩法模式、键数（BlackBeat）、关卡号
- 输出：按时间戳排列的方块/音符数组
- 算法：按 BPM 计算节拍点，按密度规则随机分布到列/五线谱位置
- 谱面密度随键数、关卡号适度提升（Lv10 比 Lv1 谱面更密）

**音频引擎（audioEngine.ts）**：

- 统一管理 Web Audio Context
- 处理 3 路音量（主/音效/音乐）
- 预加载固定音效，避免首次播放延迟

**判定引擎（judgeEngine.ts）**：

- 输入：当前时间戳、击中的列/坐标
- 输出：判定结果（Perfect/Good/OK/Miss）+ 得分
- 维护连击计数

**进度管理（useProgressStore.ts）**：

- 解锁下一关：当前关分数达 S+ 且当前关 < 10
- Lv10 通关：设置 `completed = true`，触发成就
- 提供 `canUnlockNext(mode, difficulty)` 方法供 UI 判断"下一关"按钮状态

---

## 八、验收标准

### 8.1 功能验收清单

- [ ]  打开即可体验 6 首内置曲目（无 API Key 也能玩）
- [ ]  输入 API Key 失焦自动验证，成功后"下一关"按钮可用
- [ ]  BlackBeat 键数在 10 关内按映射表正确变化
    - Easy: 4→6
    - Hard: 6→8
    - Expert: 7→9
- [ ]  每个模式每个难度**最多 10 关**，Lv10 通关后"下一关"按钮变为"已通关"
- [ ]  两种玩法均可完整游玩并正确评级（含 OK 判定）
- [ ]  关卡解锁逻辑正确（需 S+ 才能开下一关）
- [ ]  中途退出不计等级不计分
- [ ]  生成的歌曲自动入库，支持下载/重命名/删除
- [ ]  4 种主题可切换且保存
- [ ]  按键可按"难度+键数"组合自定义绑定
- [ ]  帮助页清晰展示两种玩法操作及键数规则
- [ ]  刷新页面后所有进度/设置保留
- [ ]  通关成就正确触发（6 条线独立 + 全通关徽章）

### 8.2 性能指标

- 首屏加载 < 2 秒
- 游戏帧率稳定 60 FPS
- IndexedDB 单次读写 < 100ms
- ElevenLabs 生成音乐请求超时 60s

### 8.3 兼容性

- Chrome 最新 3 个版本
- Edge 最新 3 个版本
- Firefox 最新 3 个版本
- Safari 最新 2 个版本

---

## 九、风险与缓解

| 风险 | 等级 | 缓解方案 |
| --- | --- | --- |
| ElevenLabs Music API 生成质量不稳定 | 中 | prompt 模板充分测试，提供重新生成按钮 |
| 浏览器 CORS 策略拦截 API 请求 | 中 | 文档说明，必要时提供 CORS Proxy 方案 |
| IndexedDB 容量受浏览器限制 | 低 | 异常时 Toast 提示 |
| 谱面与音乐节奏不完全同步 | 低 | 采用固定 BPM 方案，降低预期 |
| API Key 明文存储被窃取 | 低 | 文档提示用户只在可信设备使用 |
| 9 键模式对玩家手位要求高 | 低 | 帮助页提供推荐手位图示 |

---

## 📎 附录：关键常量定义

```tsx
// src/constants.ts
export const DIFFICULTIES = ['easy', 'hard', 'expert'] as const;
export const MODES = ['blackbeat', 'staffcatcher'] as const;
export const STYLES = ['pop', 'classical', 'electronic', 'jazz', '8bit', 'anime', 'random'] as const;
export const DURATIONS = [30, 60, 90] as const;

export const BPM_MAP = { easy: 80, hard: 110, expert: 140 } as const;

// ⭐ 每个难度固定 10 关
export const MAX_LEVEL = 10;

// ⭐ 10 关键数映射表（仅 BlackBeat 使用）
export const KEY_COUNT_TABLE = {
  easy:   [4, 4, 4, 4, 5, 5, 5, 6, 6, 6],
  hard:   [6, 6, 6, 6, 7, 7, 7, 8, 8, 8],
  expert: [7, 7, 7, 8, 8, 8, 8, 9, 9, 9],
} as const;

// 各键数的默认按键绑定
export const DEFAULT_KEY_BINDINGS: Record<number, string[]> = {
  4: ['KeyD', 'KeyF', 'KeyJ', 'KeyK'],
  5: ['KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK'],
  6: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
  7: ['KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL'],
  8: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  9: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
};

// 评级
export const GRADES = ['SSS', 'SS', 'S', 'A', 'B', 'C', 'D'] as const;
export const GRADE_THRESHOLDS = {
  SSS: 0.98, SS: 0.93, S: 0.85,
  A: 0.75, B: 0.60, C: 0.40, D: 0,
} as const;
export const UNLOCK_GRADE = 'S';

// 判定阈值（像素）
export const JUDGE_THRESHOLDS = {
  blackbeat:    { perfect: 15, good: 35, ok: 60 },
  staffcatcher: { perfect: 25, good: 50, ok: 80 },
} as const;

// 得分公式
export const SCORE_FORMULA = {
  perfect: (combo: number) => 100 + combo * 10,
  good:    (combo: number) => 60  + combo * 5,
  ok:      (combo: number) => 25  + combo * 2,
  miss:    () => 0,
} as const;

export const THEMES = ['dark-neon', 'light-minimal', 'cyber-punk', 'anime-pastel'] as const;
```