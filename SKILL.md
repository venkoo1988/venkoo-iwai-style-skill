---
name: venkoo-iwai-style-skill
description: "Venkoo 的岩井俊二风格摄影作品集与宣传片工程。This skill should be used when the user wants to build or modify a Japanese-minimal, Iwai-shunji-style photography portfolio site, or produce matching short promo films (title sequence, falling snow, film-develop reveal, lightbox). Includes a zero-dependency static site template, a data-driven photos.js content model, and three onetake composition blueprints."
agent_created: true
---

# venkoo 的岩井俊二风格 skill

一套可复用的**静态摄影作品集 + 宣传片工程**：雪白底、墨青字、日文明朝体、电影片头、雪粒、胶片显影、等高行网格、灯箱、背景音乐，以及三条配套宣传片的合成脚本说明。

## 何时使用

- 用户要做一个**岩井俊二 / 日系极简**风格的摄影作品集网站。
- 用户要在现有站点上改文案、换照片、调整系列、做手机/电脑双端适配。
- 用户要为作品集做**宣传短片**：显影叙事、纯氛围雪片、竖版小红书视频。
- 用户要理解这套站点的**数据驱动改法**（只改 `photos.js`，不动 JS/CSS）。

## 怎么用

### 1. 先读说明

读取 `README.md`，拿到：仓库结构、本地预览命令、`photos.js` 的数据字段、`ratio` 的硬依赖、BGM 自备说明、宣传片工程清单。

### 2. 搭站点

1. 复制仓库根目录的 `index.html`、`styles.css`、`app.js`、`photos.js` 到目标目录。
2. 复制 `assets/photos/`（如未随仓库分发，运行 `python scripts/fetch_photos.py` 从公开链接拉取演示图）。
3. 在 `photos.js` 里改内容：`IWAI_SITE`（品牌/封面/系列/联系方式）、`IWAI_PHOTOS`（照片元数据）。
4. 用 `python -m http.server 8000` 本地预览。

### 3. 改内容的关键约束

- `ratio` 字段是**硬依赖**：桌面端等高行布局靠它算宽度，填错或缺失会导致排版错乱。
- 封面 = 英文品牌 + 日文；首屏往下 = 日文；联系方式按受众语言写。
- 首屏的片头序列、雪粒、Ken Burns、显影入场、氛围带在手机和桌面都开启；仅 `prefers-reduced-motion` 时降级。
- 背景音乐不能自动播放：代码在首次用户交互后以 0.3 音量淡入循环；音乐文件由用户自备、放到 `assets/audio/bgm.mp3`。

### 4. 双端验证

用手机视口（390×844，触屏）和桌面视口（1440×900）分别检查：

- 多次切换系列后，全部照片都应正常显示（不能出现空白图）。
- 灯箱翻页键在手机端应位于**底部两侧**、在桌面端位于**中线两侧**，且可点击。
- 开启"动画减弱"时，所有动效降级为静态。

### 5. 宣传片工程

读取 `promo/README.md` 与 `promo/comp*.html`：

- `comp.html`：方案 A 横版「显影」——照片显影 → 照片墙 → 进入站点 → 落款。
- `comp_v.html`：方案 A 竖版 9:16，日语旁白 + 字幕。
- `comp_d.html`：方案 D 竖版「雪の便り」——落雪 + 诗句 + 四季闪回，无旁白。

合成采用"一切都是时间 t 的纯函数"（`window.__seek(t)`），逐帧截图渲染。**`motion.js` 依赖 onetake 技能（PolyForm Noncommercial），本仓库不随附**；使用前在 WorkBuddy 中安装 `onetake` 技能，把 `motion.js` 复制到 `promo/`。日语旁白用 edge-tts（`ja-JP-NanamiNeural`），混音需 numpy / scipy / ffmpeg。

## 资源清单

| 路径 | 用途 |
|---|---|
| `README.md` | 完整使用与定制说明 |
| `index.html` / `styles.css` / `app.js` / `photos.js` | 零依赖静态站模板 |
| `scripts/fetch_photos.py` | 拉取演示照片（因仓库不分发二进制） |
| `promo/README.md` | 三条宣传片的工程说明 |
| `promo/comp*.html` | 三条宣传片合成脚本 |
| `promo/build_audio*.py` / `promo/vo/make_vo.py` | 日语配音与混音脚本 |
