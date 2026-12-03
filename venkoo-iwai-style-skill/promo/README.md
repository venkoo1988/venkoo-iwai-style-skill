# 宣传片工程（onetake 合成）

三条片子共用同一套方法：**一个 HTML 合成文件，一切画面都是时间 t 的纯函数**（`window.__seek(t)`），逐帧截图渲染，带真实快门运动模糊。

| 文件 | 片子 | 说明 |
|---|---|---|
| `comp.html` | 方案 A「显影」横版 | 21s，1920×1080：白纸 → 相纸显影 → 拉远成照片墙 → 推近进入站点首屏 → 落款。日语旁白 4 句 + 字幕 + 钢琴。 |
| `comp_v.html` | 方案 A 竖版 | 19.6s，1080×1920（4K 定稿 2160×3840）：同故事，柔女声日语旁白 + 字幕，适合小红书。 |
| `comp_d.html` | 方案 D「雪の便り」竖版 | 16s，1080×1920：落雪 + 女高生走入雪原 + 三句诗 + 四季闪回 + 落款，**无旁白**，风声 + 钢琴。 |
| `build_audio.py` | A 横版混音 | 旁白按时间轴摆放 + 站点 BGM 压低。 |
| `build_audio_d.py` | D 混音 | 低通噪声做风 + BGM + 切换处 whoosh。 |
| `vo/make_vo.py` | 日语旁白 | edge-tts，`ja-JP-NanamiNeural`；支持 `RATE` / `PITCH` 环境变量。 |
| `shoot_stills.py` | 关键帧拼图 | 渲染前先看画面，省时间。 |

## 前置依赖

- WorkBuddy 技能 **onetake**：提供 `motion.js` 与 `render.py`。**`motion.js` 因 PolyForm Noncommercial 许可不随本仓库分发**；安装 onetake 后把它的 `lib/motion.js` 复制到本目录。
- Python：numpy / scipy / Pillow / playwright / edge-tts；ffmpeg / ffprobe；node。
- 背景音乐：把你的**授权曲**放到 `../assets/audio/bgm.mp3`（原曲有版权，未随仓库分发）。

## 渲染流程

```bash
# 1) 生成日语旁白（竖版更柔的声线）
VO_OUT=vo RATE=+0% PITCH=+14Hz python vo/make_vo.py

# 2) 混音（按 comp 里 VO 起点调整 STARTS）
VO_DIR=vo DUR=19.6 STARTS=0.7,5.15,9.3,14.05 OUT=audio_v.wav python build_audio.py

# 3) 先看关键帧
python shoot_stills.py

# 4) 渲染草稿（1080p30）
python "<onetake>/scripts/render.py" comp_v.html --out draft_v.mp4 --sfx audio_v.wav --width 1080 --height 1920 --workers 6

# 5) 定稿 4K：把 --scale 2 --fps 30 加上
```

## 设计要点

- 显影：照片从 `blur(7px) saturate(.78) contrast(.82) scale(1.04)` 过渡到清晰，白底当相纸。
- 雪粒：canvas 上用固定种子的 `f(t)` 绘制（**不要在渲染路径用 `Math.random()`**，否则快门模糊会闪）。
- 字幕：在白墙上也必须可读，所以带半透明深色底衬。
- 片头播放时隐藏首屏文字，避免和片头标题重叠；退场再淡入。
