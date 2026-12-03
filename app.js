/* ============================================================
   Venkoo Photograph — 交互逻辑
   不依赖任何外部库：瀑布网格 / 筛选 / 灯箱 / 首屏滚动同步
   改内容只动 photos.js，不用改这个文件
   ============================================================ */

(function () {
  "use strict";

  var SITE = window.IWAI_SITE;
  var PHOTOS = (window.IWAI_PHOTOS || []).filter(function (p) { return !p.hero; });
  var HERO = (window.IWAI_PHOTOS || []).filter(function (p) { return p.hero; })[0];

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none), (max-width: 640px)").matches;

  /* ---------- 首屏 ---------- */

  var hero = document.querySelector(".hero");
  var heroImg = document.querySelector(".hero__img");
  var heroMedia = document.querySelector(".hero__media");

  if (HERO) {
    heroImg.src = HERO.file;
    heroImg.alt = HERO.title;
  }

  var ticking = false;
  function onScroll() {
    if (ticking || reduced) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      var vh = window.innerHeight;
      if (y < vh * 1.2 && heroMedia) {
        var p = Math.min(y / vh, 1);
        // 只缩放不位移：从中心放大，任何滚动位置都不露边
        heroMedia.style.transform = "scale(" + (1 + p * (isTouch ? 0.05 : 0.08)) + ")";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* 雪粒 / 光尘飘落（手机也开，粒子数随屏宽自适应减少；仅减弱模式关） */
  var snowCanvas = document.querySelector(".hero__snow");
  if (snowCanvas && !reduced) {
    var sctx = snowCanvas.getContext("2d");
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var sw = 0, sh = 0, flakes = [], snowRAF = 0, snowVisible = true;
    function newFlake(spread) {
      return {
        x: Math.random() * sw,
        y: spread ? Math.random() * sh : -8,
        r: 0.6 + Math.random() * 1.9,
        vy: 0.12 + Math.random() * 0.32,
        vx: (Math.random() - 0.5) * 0.18,
        a: 0.10 + Math.random() * 0.30,
        ph: Math.random() * Math.PI * 2,
        ps: 0.004 + Math.random() * 0.006
      };
    }
    function snowResize() {
      sw = snowCanvas.clientWidth; sh = snowCanvas.clientHeight;
      snowCanvas.width = Math.round(sw * DPR);
      snowCanvas.height = Math.round(sh * DPR);
      sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var n = Math.max(14, Math.round(sw / 42));
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(newFlake(true));
    }
    function snowFrame() {
      snowRAF = requestAnimationFrame(snowFrame);
      if (!snowVisible) return;
      sctx.clearRect(0, 0, sw, sh);
      drawHalo();
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += f.ps;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.ph) * 0.18;
        if (f.y > sh + 8) { flakes[i] = newFlake(false); continue; }
        if (f.x < -8) f.x = sw + 8; else if (f.x > sw + 8) f.x = -8;
        sctx.beginPath();
        sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        sctx.fillStyle = "rgba(246,252,255," + f.a + ")";
        sctx.fill();
      }
      drawGrain();
    }
    /* 光晕：两团缓慢漂移的柔光（暖 + 冷），让首屏从静止海报变活画 */
    var haloA = { t: 0 }, haloB = { t: 1.7 };
    function drawHalo() {
      haloA.t += 0.0015; haloB.t += 0.0011;
      var specs = [
        { x: sw * (0.42 + 0.30 * Math.sin(haloA.t * 0.7)), y: sh * (0.36 + 0.2 * Math.cos(haloA.t)), r: Math.max(sw, sh) * 0.46, col: "255,236,212", a: 0.14 },
        { x: sw * (0.66 + 0.24 * Math.sin(haloB.t)), y: sh * (0.62 + 0.18 * Math.cos(haloB.t * 0.8)), r: Math.max(sw, sh) * 0.4, col: "198,222,240", a: 0.12 }
      ];
      sctx.globalCompositeOperation = "lighter";
      specs.forEach(function (s) {
        var g = sctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        g.addColorStop(0, "rgba(" + s.col + "," + s.a + ")");
        g.addColorStop(1, "rgba(" + s.col + ",0)");
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, sw, sh);
      });
      sctx.globalCompositeOperation = "source-over";
    }
    /* 胶片颗粒：预渲染噪点块，每帧随机偏移平铺，模拟 35mm 颗粒 */
    var grainTile = document.createElement("canvas");
    grainTile.width = 256; grainTile.height = 256;
    (function () {
      var gx = grainTile.getContext("2d");
      var img = gx.createImageData(256, 256);
      for (var i = 0; i < img.data.length; i += 4) {
        var v = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      gx.putImageData(img, 0, 0);
    })();
    function drawGrain() {
      sctx.globalAlpha = 0.035;
      var ox = -(Math.random() * 256), oy = -(Math.random() * 256);
      for (var x = ox; x < sw; x += 256) {
        for (var y = oy; y < sh; y += 256) sctx.drawImage(grainTile, x, y);
      }
      sctx.globalAlpha = 1;
    }
    function snowUpdate() { snowVisible = window.scrollY < window.innerHeight * 0.92; }
    snowResize();
    window.addEventListener("resize", snowResize);
    window.addEventListener("scroll", snowUpdate, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (snowRAF) cancelAnimationFrame(snowRAF); snowRAF = 0; }
      else if (!snowRAF) { snowUpdate(); snowFrame(); }
    });
    snowFrame();
  }

  /* 电影片头序列：进站一段岩井式开场，可被滚动/点击/按键跳过；仅减弱模式不显示（手机也开） */
  var titleSeq = document.querySelector(".title-seq");
  if (titleSeq && !reduced) {
    titleSeq.classList.add("is-play");
    if (hero) hero.classList.add("is-titling");
    var tsTimer = setTimeout(dismissTitle, 3900);
    function dismissTitle() {
      if (!titleSeq || titleSeq.classList.contains("is-done")) return;
      titleSeq.classList.add("is-done");
      if (hero) hero.classList.remove("is-titling");
      clearTimeout(tsTimer);
      setTimeout(function () { if (titleSeq) titleSeq.style.display = "none"; }, 1000);
    }
    function skipTitle() { dismissTitle(); }
    window.addEventListener("scroll", skipTitle, { passive: true, once: true });
    titleSeq.addEventListener("click", skipTitle);
    document.addEventListener("keydown", skipTitle, { once: true });
  }

  /* 循环氛围片段：序言与网格之间的视觉呼吸点（仅在视口内运行；仅减弱模式关，手机也开） */
  var ambCanvas = document.querySelector(".ambient__canvas");
  if (ambCanvas && !reduced) {
    var actx = ambCanvas.getContext("2d");
    var aDPR = Math.min(window.devicePixelRatio || 1, 2);
    var aw = 0, ah = 0, ambParts = [], ambRAF = 0, ambVisible = false;
    function ambNew() {
      return {
        x: Math.random() * aw,
        y: Math.random() * ah,
        r: 18 + Math.random() * 48,
        vx: (0.12 + Math.random() * 0.32) * (Math.random() < 0.5 ? -1 : 1),
        vy: (Math.random() - 0.5) * 0.1,
        a: 0.05 + Math.random() * 0.1,
        ph: Math.random() * 6.28,
        ps: 0.003 + Math.random() * 0.005
      };
    }
    function ambResize() {
      aw = ambCanvas.clientWidth; ah = ambCanvas.clientHeight;
      ambCanvas.width = Math.round(aw * aDPR);
      ambCanvas.height = Math.round(ah * aDPR);
      actx.setTransform(aDPR, 0, 0, aDPR, 0, 0);
      ambParts = [];
      var n = Math.max(10, Math.round(aw / 64));
      for (var i = 0; i < n; i++) ambParts.push(ambNew());
    }
    function ambFrame() {
      ambRAF = requestAnimationFrame(ambFrame);
      if (!ambVisible) return;
      actx.clearRect(0, 0, aw, ah);
      for (var i = 0; i < ambParts.length; i++) {
        var p = ambParts[i];
        p.ph += p.ps;
        p.x += p.vx;
        p.y += p.vy + Math.sin(p.ph) * 0.14;
        if (p.x < -90) p.x = aw + 90; else if (p.x > aw + 90) p.x = -90;
        if (p.y < -90) p.y = ah + 90; else if (p.y > ah + 90) p.y = -90;
        var col = p.r > 44 ? "214,230,242" : "246,252,255";
        var g = actx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, "rgba(" + col + "," + p.a + ")");
        g.addColorStop(1, "rgba(" + col + ",0)");
        actx.fillStyle = g;
        actx.beginPath();
        actx.arc(p.x, p.y, p.r, 0, 6.28);
        actx.fill();
      }
      var t = performance.now() / 1000;
      var sx = ((t * 0.05) % 1.3 - 0.15) * aw;
      var lg = actx.createLinearGradient(sx - 170, 0, sx + 170, 0);
      lg.addColorStop(0, "rgba(246,252,255,0)");
      lg.addColorStop(0.5, "rgba(246,252,255,0.05)");
      lg.addColorStop(1, "rgba(246,252,255,0)");
      actx.fillStyle = lg;
      actx.fillRect(0, 0, aw, ah);
    }
    ambResize();
    window.addEventListener("resize", ambResize);
    if ("IntersectionObserver" in window) {
      var ambIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          ambVisible = e.isIntersecting;
          if (ambVisible && !ambRAF) ambFrame();
        });
      }, { threshold: 0 });
      ambIO.observe(ambCanvas);
    } else { ambVisible = true; ambFrame(); }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (ambRAF) cancelAnimationFrame(ambRAF); ambRAF = 0; }
      else if (ambVisible && !ambRAF) ambFrame();
    });
  }

  /* ---------- 序言（跟随当前系列整套切换） ---------- */

  function currentSeriesObj() {
    var found = SITE.series.filter(function (s) { return s.id === currentSeries; })[0];
    return found || SITE.series[0];
  }

  function renderIntro() {
    var s = currentSeriesObj();
    var idx = SITE.series.indexOf(s);
    document.querySelector(".intro__kicker").textContent =
      (SITE.collectionTitleJa || SITE.collectionTitle) + " · 第" + (idx + 1) + "シリーズ — " + s.season;
    document.querySelector(".intro__title").textContent = s.name;
    /* 字幕逐行淡入：按日文标点分句，逐句（inline-block）浮起 */
    var note = s.note || "";
    var clauses = note.split(/(?<=。|、|—)/).filter(function (t) { return t.length; });
    document.querySelector(".intro__text").innerHTML = clauses.map(function (c, i) {
      var d = (0.16 + i * 0.13).toFixed(2);
      return '<span class="ln" style="transition-delay:' + d + 's">' + c + "</span>";
    }).join("");
  }

  renderIntro();

  document.querySelector(".hero__brand").textContent = SITE.heroTitle;
  document.querySelector(".hero__tag").textContent = SITE.heroTagline;
  document.querySelector(".hero__mark").textContent = SITE.heroMark;
  document.querySelector(".hero__series").textContent = SITE.collectionTitleJa;
  document.querySelector(".hero__meta-l").textContent = SITE.heroMetaLeft || "";
  document.querySelector(".hero__meta-r").textContent = SITE.heroMetaRight || "";

  /* 序言入场：进入视口一次，标题先、正文 80ms 后 */
  var intro = document.querySelector(".intro");
  if ("IntersectionObserver" in window && !reduced) {
    var introIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          introIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.2 });
    introIO.observe(intro);
  } else {
    intro.classList.add("is-in");
  }

  /* ---------- 系列 tab ---------- */

  var tabsEl = document.querySelector(".tabs");
  var galleryEl = document.querySelector(".gallery");
  var emptyEl = document.querySelector(".empty");
  var currentSeries = SITE.series[0].id;

  /* 共享滑动指示器：单个元素在 tab 间移动 */
  var indicator = document.createElement("span");
  indicator.className = "tabs__indicator";
  tabsEl.appendChild(indicator);

  function moveIndicator(btn) {
    if (!btn) return;
    var tr = btn.getBoundingClientRect();
    var cr = tabsEl.getBoundingClientRect();
    var x = tr.left - cr.left + tabsEl.scrollLeft;
    var y = tr.bottom - cr.top + tabsEl.scrollTop;
    indicator.style.width = tr.width + "px";
    indicator.style.transform = "translateX(" + x + "px)";
    indicator.style.top = y + "px";
  }

  /* 手机端点中右侧 tab 时，把它滚进可视区（只动 tabs 容器，不卷页面） */
  function revealTab(btn) {
    var tr = btn.getBoundingClientRect();
    var cr = tabsEl.getBoundingClientRect();
    var delta = 0;
    if (tr.left < cr.left + 12) delta = tr.left - cr.left - 12;
    else if (tr.right > cr.right - 12) delta = tr.right - cr.right + 12;
    if (delta) tabsEl.scrollLeft += delta;
  }

  SITE.series.forEach(function (s, si) {
    var count = PHOTOS.filter(function (p) { return p.series === s.id; }).length;
    var btn = document.createElement("button");
    btn.className = "tab" + (si === 0 ? " is-active" : "");
    btn.type = "button";
    btn.dataset.series = s.id;
    if (si === 0) btn.setAttribute("aria-current", "true");
    btn.innerHTML =
      '<span class="tab__num">' + String(si + 1).padStart(2, "0") + "</span>" + s.name +
      '<span class="tab__count">' + count + "</span>";
    btn.addEventListener("click", function () {
      if (currentSeries === s.id) return;
      currentSeries = s.id;
      tabsEl.querySelectorAll(".tab").forEach(function (t) {
        var on = t === btn;
        t.classList.toggle("is-active", on);
        if (on) t.setAttribute("aria-current", "true");
        else t.removeAttribute("aria-current");
      });
      moveIndicator(btn);
      revealTab(btn);
      renderIntro();
      /* 字幕逐行淡入重播：整段序言随新系列重新浮起 */
      if (intro) {
        intro.classList.remove("is-in");
        if (!reduced) { void intro.offsetWidth; }
        intro.classList.add("is-in");
      }
      applyFilter();
    });
    tabsEl.appendChild(btn);
  });

  /* 初始定位 + 窗口变化时重新算（字体加载完再校准一次） */
  requestAnimationFrame(function () { moveIndicator(tabsEl.querySelector(".tab.is-active")); });
  window.addEventListener("load", function () { moveIndicator(tabsEl.querySelector(".tab.is-active")); });
  var resizeRaf = false;
  window.addEventListener("resize", function () {
    if (resizeRaf) return;
    resizeRaf = true;
    requestAnimationFrame(function () {
      moveIndicator(tabsEl.querySelector(".tab.is-active"));
      layoutGallery();
      resizeRaf = false;
    });
  });

  /* ---------- 网格渲染 ---------- */

  PHOTOS.forEach(function (p, i) {
    var fig = document.createElement("figure");
    fig.className = "figure";
    fig.dataset.series = p.series;
    fig.dataset.index = i;
    fig.dataset.delay = Math.min(i * 60, 420);
    fig.innerHTML =
      '<div class="figure__frame"><img class="figure__img" src="' + p.file + '" alt="' + p.title +
      '" loading="lazy" decoding="async"' + (p.ratio ? ' style="aspect-ratio:' + p.ratio + '"' : "") + '></div>' +
      '<figcaption class="figure__cap"><b>' + p.title + '</b><span>' + p.no + " · " + p.date + " · " + p.place + "</span></figcaption>";
    fig.addEventListener("click", function () { openLightbox(i); });
    galleryEl.appendChild(fig);
  });

  /* 入场：占位框一直可见，等图片解码完再播显影——不对着空框放动画 */
  function revealFigure(fig) {
    if (fig.classList.contains("is-in")) return;   // 幂等：已经显影过就不再重复播
    var img = fig.querySelector(".figure__img");
    var cap = fig.querySelector(".figure__cap");
    var delay = parseInt(fig.dataset.delay || "0", 10);
    if (img) img.style.transitionDelay = delay + "ms";
    if (cap) cap.style.transitionDelay = (delay + 250) + "ms";
    if (img && !img.complete) {
      img.addEventListener("load", function () { fig.classList.add("is-in"); }, { once: true });
      img.addEventListener("error", function () { fig.classList.add("is-in"); }, { once: true });
    } else {
      fig.classList.add("is-in");
    }
  }

  /* ---------- 等高行铺满（≥641px）----------
     多列瀑布流在"照片少 + 竖横混排"时会分出高矮悬殊的列、甚至整列空着，
     底边参差几百像素。这里改成：每行自己等高、横向铺满容器，底边永远齐平。
     做法：对每行试各种张数，挑算出来最接近目标行高的那一种。 */

  function photoRatio(fig) {
    var p = PHOTOS[parseInt(fig.dataset.index, 10)];
    var m = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec((p && p.ratio) || "");
    return m ? parseFloat(m[1]) / parseFloat(m[2]) : 3 / 2;
  }

  function layoutGallery() {
    var figs = [].slice.call(galleryEl.querySelectorAll(".figure:not(.is-hidden)"));
    /* 手机走 CSS 多列瀑布流，清掉行内宽度免得干扰 */
    if (window.innerWidth <= 640 || !figs.length) {
      figs.forEach(function (f) { f.style.width = ""; });
      return;
    }
    var cs = window.getComputedStyle(galleryEl);
    var W = galleryEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var g = parseFloat(cs.columnGap) || 12;
    var target = W >= 1100 ? 420 : (W >= 640 ? 320 : 280);
    var maxH = target * 1.35; /* 只剩一两张时限高，左侧对齐留白，别撑成巨图 */

    var ratios = figs.map(photoRatio);

    function rowHeight(start, n) {
      var s = 0;
      for (var q = start; q < start + n; q++) s += ratios[q];
      return (W - g * (n - 1)) / s;
    }

    var rows = [];
    var i = 0;
    while (i < figs.length) {
      var best = null;
      for (var j = i; j < figs.length; j++) {
        var n = j - i + 1;
        var h = rowHeight(i, n);
        var diff = Math.abs(h - target);
        if (!best || diff < best.diff) best = { start: i, n: n, h: h, diff: diff };
      }
      rows.push(best);
      i += best.n;
    }

    /* 末行只剩一张会孤零零吊在左边、右边空一大片——从上一行借一张过来配成对 */
    if (rows.length > 1 && rows[rows.length - 1].n === 1) {
      var last = rows[rows.length - 1], prev = rows[rows.length - 2];
      if (prev.n > 1) {
        prev.n -= 1;
        last.start -= 1;
        last.n = 2;
        prev.h = rowHeight(prev.start, prev.n);
        last.h = rowHeight(last.start, last.n);
      }
    }

    rows.forEach(function (row) {
      var h = row.h > maxH ? maxH : row.h;
      for (var m = 0; m < row.n; m++) {
        var idx = row.start + m;
        figs[idx].style.width = (ratios[idx] * h).toFixed(2) + "px";
      }
    });
  }

  var filterToken = 0;

  /* 切换系列：直接显隐，新出现的照片淡入（无过场动画） */
  function applyFilter() {
    var token = ++filterToken;
    var visible = [];
    galleryEl.querySelectorAll(".figure").forEach(function (fig) {
      var show = fig.dataset.series === currentSeries;
      fig.classList.toggle("is-hidden", !show);
      if (show) visible.push(fig);
    });

    layoutGallery();

    var none = visible.length === 0;
    emptyEl.classList.toggle("is-show", none);
    if (none) {
      var cur = SITE.series.filter(function (s) { return s.id === currentSeries; })[0];
      emptyEl.innerHTML =
        '<span class="empty__seal">撮影中</span>' +
        '<span class="empty__text">「' + (cur ? cur.name : "") + '」はまだ雪の途中</span>';
    }

    visible.forEach(function (fig, i) {
      fig.classList.remove("is-in");
      /* 重新挂观察：切系列后，之前在视口上方已显示过、现在被挤到视口下方的图，
         IO 早先已 unobserve，若不再挂回来就永远不会显示（=手机端切几次后部分图空白） */
      if (io) io.observe(fig);
      fig.dataset.delay = Math.min(i * 60, 420);
      /* 视口下方的不提前播放入场——交给 IntersectionObserver 滚到再看 */
      if (fig.getBoundingClientRect().top > window.innerHeight) return;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (token === filterToken) revealFigure(fig);
        });
      });
    });
  }

  /* ---------- 入场观察 ---------- */

  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          revealFigure(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px 40px 0px" });

    galleryEl.querySelectorAll(".figure").forEach(function (fig) { io.observe(fig); });
  } else {
    galleryEl.querySelectorAll(".figure").forEach(function (fig) { fig.classList.add("is-in"); });
  }

  /* 首次加载：应用默认系列筛选（否则 17 张全显示，和默认选中的 tab 不一致） */
  applyFilter();

  /* ---------- 灯箱 ---------- */

  var lb = document.querySelector(".lightbox");
  var lbImg = document.querySelector(".lightbox__img");
  var lbCap = document.querySelector(".lightbox__cap");
  var lbNo = document.querySelector(".lightbox__no");
  var lbTotal = document.querySelector(".lightbox__total");
  var lbIndex = 0;
  var lastFocus = null;

  function currentList() {
    return PHOTOS.filter(function (p) { return p.series === currentSeries; });
  }

  function renderLightbox() {
    var list = currentList();
    var p = list[lbIndex];
    if (!p) return;
    lbImg.src = p.file;
    lbImg.alt = p.title;
    lbCap.textContent = p.title + " — " + p.no + " · " + p.date + " · " + p.place;
    lbNo.textContent = p.no;
    lbTotal.textContent = "/ " + String(list.length).padStart(2, "0");
  }

  function openLightbox(i) {
    var list = currentList();
    lbIndex = Math.max(0, list.indexOf(PHOTOS[i]));
    lastFocus = document.activeElement;
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    // 锁滚动：保存具体值再还原（不用 style.overflow = ""）
    lb.dataset.prevOverflow = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";
    renderLightbox();
    document.querySelector(".lightbox__close").focus();
  }

  function closeLightbox() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = lb.dataset.prevOverflow || "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* 翻页：直接换片，无过场动画 */
  function step(d) {
    var list = currentList();
    lbIndex = (lbIndex + d + list.length) % list.length;
    renderLightbox();
  }

  document.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
  document.querySelector(".lightbox__prev").addEventListener("click", function () { step(-1); });
  document.querySelector(".lightbox__next").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });

  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });

  /* ---------- 页脚 ---------- */

  document.querySelector(".footer__brand").textContent = SITE.brand;
  document.querySelector(".footer__copyright").textContent = SITE.copyright;

  var contactEl = document.querySelector(".footer__contact");
  SITE.contact.forEach(function (c) {
    var li = document.createElement("li");
    if (c.href) {
      var a = document.createElement("a");
      a.className = "footer__card";
      a.href = c.href;
      if (c.href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
      a.innerHTML = "<em>" + c.label + "</em><b>" + c.value + "</b>";
      li.appendChild(a);
    } else {
      var span = document.createElement("span");
      span.className = "footer__card";
      span.title = "点击复制";
      span.innerHTML = "<em>" + c.label + " · 点击复制</em><b>" + c.value + "</b>";
      span.addEventListener("click", function () {
        navigator.clipboard && navigator.clipboard.writeText(c.value);
        span.innerHTML = "<em>" + c.label + " · 已复制</em><b>" + c.value + "</b>";
        setTimeout(function () {
          span.innerHTML = "<em>" + c.label + " · 点击复制</em><b>" + c.value + "</b>";
        }, 1200);
      });
      li.appendChild(span);
    }
    contactEl.appendChild(li);
  });

  document.title = SITE.brand + " · " + SITE.collectionTitle;

  /* ---------- 背景音乐：轻声循环，首次用户交互后启动，右下角可开关 ---------- */
  (function () {
    var bgm = document.getElementById("bgm");
    var btn = document.querySelector(".bgm-toggle");
    if (!bgm || !btn) return;

    var VOL = 0.3;                 // 轻声
    var started = false;
    var userPaused = false;
    var INTERACT = ["scroll", "pointerdown", "keydown", "touchstart"];

    function setPlaying(on) {
      btn.classList.toggle("is-playing", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "背景音乐：播放中（点击静音）" : "背景音乐：已静音（点击播放）");
    }

    /* 音量缓入/缓出，避免突然出声 */
    function fade(to, ms) {
      var from = bgm.volume, t0 = performance.now();
      (function step(t) {
        var k = Math.min(1, (t - t0) / ms);
        bgm.volume = from + (to - from) * k;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }

    function removeInteract() {
      INTERACT.forEach(function (ev) { window.removeEventListener(ev, onFirstInteract); });
    }

    function start() {
      if (started || userPaused) return;
      bgm.volume = 0;
      var p = bgm.play();
      if (p && p.then) {
        p.then(function () { started = true; removeInteract(); fade(VOL, 1600); setPlaying(true); })
         .catch(function () { /* 被拦截：等下次用户交互再试 */ });
      } else {
        started = true; removeInteract(); fade(VOL, 1600); setPlaying(true);
      }
    }

    function onFirstInteract(e) {
      if (e && e.target && btn.contains(e.target)) return;   // 点按钮本身不算
      start();
    }

    function toggle() {
      if (started && !bgm.paused) {
        fade(0, 500);
        setTimeout(function () { bgm.pause(); }, 520);
        userPaused = true; started = false; setPlaying(false);
      } else {
        userPaused = false; started = false; start();
      }
    }

    btn.addEventListener("click", function (e) { e.stopPropagation(); toggle(); });
    INTERACT.forEach(function (ev) { window.addEventListener(ev, onFirstInteract, { passive: true }); });
    setPlaying(false);
  })();
})();
