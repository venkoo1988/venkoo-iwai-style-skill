# venkoo 的岩井俊二风格 skill（venkoo-iwai-style-skill）

一个岩井俊二风格的**纯静态摄影作品集**：全屏大图 + 电影片头 + 雪粒/光尘 + 照片显影入场 + 系列索引 + 灯箱 + 背景音乐。零外部 JS 依赖、零 CDN、零构建。

仓库里还附带三条宣传片的合成工程说明（方案 A 显影 / A 竖版 / D 雪の便り）。

## 作为 WorkBuddy Skill 使用

本仓库本身就是一个可安装的 skill：`SKILL.md` 是入口，其余文件是可复用资源。

```bash
# 装到用户级技能目录
git clone https://github.com/venkoo1988/venkoo-iwai-style-skill.git ~/.workbuddy/skills/venkoo-iwai-style-skill
```

之后在 WorkBuddy 中即可用 `@skill:venkoo-iwai-style-skill` 调用：它会指导如何从模板搭站、只改 `photos.js` 换内容、做双端验证，以及用 `promo/` 里的合成脚本出同风格宣传片。

> 若只想当普通静态站用，忽略 `SKILL.md` 即可，本站不依赖它运行。

> **脱敏说明**：真实联系方式已替换为示例值；背景音乐文件未随仓库分发（请用你自己的授权曲）。照片为示例素材，仅供演示。

## 本地预览

```bash
cd venkoo-photograph
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 改内容：只动 `photos.js`

```js
window.IWAI_SITE = {
  brand, heroTitle, heroTagline, heroMark,
  collectionTitle, collectionTitleJa,
  heroMetaLeft, heroMetaRight,
  series: [ { id, name, season, note }, ... ],
  contact: [ { label, value, href }, ... ],
  copyright
};

window.IWAI_PHOTOS = [
  { file, ratio, series, no, title, date, place, hero? }, ...
];
```

- `ratio` 填 `"2/3"` / `"3/2"` / `"1/1"`；桌面端等高行布局按它算宽度，**缺失或填错会导致排版错乱**。
- `hero: true` 的照片只用于首屏，不进网格。
- 封面（hero）= 英文品牌 + 日文；首屏往下 = 日文；联系方式按你的受众语言写。
- 换照片：把新图放进 `assets/photos/`，在 `IWAI_PHOTOS` 里加一条记录即可。

## 背景音乐

浏览器禁止自动播放，代码在**首次用户交互**（滚动/点击/按键/触摸）后以 0.3 音量淡入循环。右下角圆钮可静音/再播。

把你的**授权音乐**放到：

```
assets/audio/bgm.mp3
```

`index.html` 已引用该路径，不用改代码。原曲有版权，故未随仓库分发。

## 内置动效（手机和电脑都开）

- 电影片头序列：进站约 3.9s 的显影标题，可滚动/点击/按键跳过；系统开启"动画减弱"时自动关闭。
- 首屏雪粒 / 光尘：canvas 粒子，数量随屏宽自适应；离屏/切后台暂停。
- Living Hero：缓慢漂移的柔光 + 极淡胶片颗粒 + 大图 Ken Burns。
- 胶片显影入场：照片从模糊/低对比过渡到清晰。
- 序文逐句浮现、tab 滑动指示线、氛围呼吸带、滚动缓慢放大。

## 桌面 / 手机布局

- 桌面（≥641px）：等高行铺满（justified），宽度由 `app.js` 按 `ratio` 算，底边齐平。
- 手机（≤640px）：两列瀑布流；片头、雪、显影等效果全部保留。
- 系统 `prefers-reduced-motion: reduce` 时所有动效降级为静态。

## 宣传片工程（`promo/`）

| 文件 | 内容 |
|---|---|
| `comp.html` | 方案 A「显影」横版 21s：照片显影 → 照片墙 → 进入站点首屏 → 落款 |
| `comp_v.html` | 方案 A 竖版 19.6s（9:16）：柔女声旁白 + 日语字幕 |
| `comp_d.html` | 方案 D「雪の便り」竖版 16s：落雪 + 诗句 + 四季闪回，无旁白 |
| `build_audio.py` / `build_audio_d.py` | 旁白摆位 + 配乐/风声混音 |
| `vo/make_vo.py` | 日语旁白生成（edge-tts，`ja-JP-NanamiNeural`） |
| `shoot_stills.py` | 关键帧拼图，渲染前先看画面 |

合成脚本采用"一切都是时间 t 的纯函数"（`window.__seek(t)`），逐帧截图渲染，带真实快门运动模糊。**`motion.js` 来自 onetake 技能（PolyForm Noncommercial 许可），本仓库不随附**；请在 WorkBuddy 中安装 `onetake` 技能后再渲染，把它复制到 `promo/` 即可。日语 TTS 用 edge-tts；混音需要 numpy / scipy / ffmpeg。

## License

代码 MIT（见 `LICENSE`）。照片与文案为示例素材，仅用于演示，请勿商用或再分发。
