/* ============================================================
   Venkoo Photograph — 网站内容数据文件
   以后加照片、改文案、改联系方式，只改这个文件

   语言分工（可随时改）：
   - 首屏（hero* 开头那几行）= 封面：英文品牌 + 日文（集名竖排「四季からの便り」、副信息日文、滚动提示「下へ」）
   - 首屏往下（系列名 / 序文 / 照片标题地点）= 日文
   ============================================================ */

window.IWAI_SITE = {
  /* 品牌 */
  brand: "Venkoo Photograph",
  heroTitle: "Venkoo Photograph",
  heroTagline: "A Winter Correspondence — 2025/26",
  heroMark: "VP / 2025-26",

  /* 集名（封面大字，中文；浏览器标题也用它） */
  collectionTitle: "四季来信",
  /* 集名的日文写法（首屏往下眉标用，和封面中文不是一个字段，方便各自换） */
  collectionTitleJa: "四季からの便り",

  /* 首屏底部电影字幕信息条（左 / 右）——封面区，日文（与中文集名分开，方便各自换） */
  heroMetaLeft: "雪国便り · 六枚",
  heroMetaRight: "北海道 · 2025/26",

  /* 系列（顺序即 tab 顺序；id 要和下面照片的 series 对上） */
  /* season = 眉标里的季节；note = 切到该系列时显示的序文（日文） */
  series: [
    {
      id: "snow",
      name: "雪国便り",
      season: "WINTER 2025/26",
      note:
        "待つことと告白についての、六通の手紙。岩井俊二のまなざしを乾板にして——" +
        "露出オーバーの空、青灰色の雪、振り向かない人。雪はすべて降りつづけ、手紙はすべて旅の途中。"
    },
    {
      id: "sakura",
      name: "花眠",
      season: "SPRING 2026",
      note:
        "春は一コマしかないのに、季節まるごと眺めていた。花びらは廊下の手すりに降り、" +
        "誰かが花の下でうつむいて本を読み、昼の花影は教室のガラスに写る——" +
        "花の眠りのあいだ、すべてがゆっくり褪せていく。"
    },
    {
      id: "ether",
      name: "エーテル",
      season: "SUMMER 2026",
      note:
        "夏は麦畑をエーテルに変える。逆光で穂が光り、遠い山は灰色がかった青の靄に沈む。" +
        "風が過ぎるとき、野原ぜんぶがそっと息をする。"
    },
    {
      id: "daily",
      name: "日常の光",
      season: "SPRING 2026",
      note:
        "街の光は日常が少しずつ貯めたもの——ホームの赤信号、廊下の床の光のしみ、土手の夕暮れ。" +
        "いちばんありふれた一日も、送りだす値打ちがある。"
    },
    {
      id: "empty",
      name: "空景",
      season: "2026",
      note:
        "人のいない画面は、風景が語るために残された場所。水は夕暮れのなかに空を書きとめ、" +
        "空のベンチには去年の花びらが落ち、カーテンは風にめくられ、" +
        "雨上がりの水たまりには空ぜんぶが映っている——残りは、見る人が補ってくれればいい。"
    }
  ],

  /* 联系方式（按你的要求公开；label 是显示名，value 是内容，href 是链接，没有链接就留空）
     label 保留中文：来约稿的多是国内客人，看得懂才联系得上 */
  contact: [
    { label: "小红书", value: "your-xiaohongshu-id", href: "" },
    { label: "邮箱", value: "hello@example.com", href: "mailto:hello@example.com" },
    { label: "微信", value: "your-wechat-id", href: "" },
    { label: "电话", value: "000-0000-0000", href: "" }
  ],

  copyright: "© 2026 Venkoo Photograph"
};

/* ============================================================
   照片列表
   - file: 图片路径（放在 assets/photos/ 里）
   - series: 所属系列 id（要和上面的系列对上）
   - no: 编号（显示用，如 "01"）
   - title: 照片小标题（日文）
   - date / place: 日期 / 地点（日文地名；灯箱和网格 caption 用）
   - ratio: 宽高比（如 "2/3"）。加载前按这个比例预留位置，照片没下载完时排版也不会跳——竖图 "2/3"、横图 "3/2"、方图 "1/1"
   - hero: true 表示只用在首屏大图，不进网格
   ============================================================ */

window.IWAI_PHOTOS = [
  {
    file: "assets/photos/snow-test3-hq.jpg",
    ratio: "2/3",
    series: "snow",
    no: "00",
    title: "出発",
    date: "2025.12.18",
    place: "小樽",
    hero: true
  },
  {
    file: "assets/photos/snow-01-hq.jpg",
    ratio: "2/3",
    series: "snow",
    no: "01",
    title: "赤いマフラー",
    date: "2026.01.07",
    place: "小樽"
  },
  {
    file: "assets/photos/snow-02-hq.jpg",
    ratio: "3/2",
    series: "snow",
    no: "02",
    title: "足跡",
    date: "2026.01.09",
    place: "天塩"
  },
  {
    file: "assets/photos/snow-03-hq.jpg",
    ratio: "1/1",
    series: "snow",
    no: "03",
    title: "氷の模様",
    date: "2026.01.22",
    place: "石狩川"
  },
  {
    file: "assets/photos/snow-04-hq.jpg",
    ratio: "2/3",
    series: "snow",
    no: "04",
    title: "窓の外の雪",
    date: "2026.02.03",
    place: "余市"
  },
  {
    file: "assets/photos/snow-05-hq.jpg",
    ratio: "3/2",
    series: "snow",
    no: "05",
    title: "遠くの電線",
    date: "2026.02.14",
    place: "増毛"
  },
  {
    file: "assets/photos/snow-06-hq.jpg",
    ratio: "2/3",
    series: "snow",
    no: "06",
    title: "赤いポスト",
    date: "2026.02.27",
    place: "小樽"
  },
  {
    file: "assets/photos/sakura-hq.jpg",
    ratio: "2/3",
    series: "sakura",
    no: "01",
    title: "花眠",
    date: "2026.04.11",
    place: "鎌倉"
  },
  {
    file: "assets/photos/sakura-02-hq.jpg",
    ratio: "2/3",
    series: "sakura",
    no: "02",
    title: "散る花びら",
    date: "2026.04.13",
    place: "鎌倉"
  },
  {
    file: "assets/photos/sakura-03-hq.jpg",
    ratio: "3/2",
    series: "sakura",
    no: "03",
    title: "花の下で",
    date: "2026.04.15",
    place: "京都"
  },
  {
    file: "assets/photos/sakura-04-hq.jpg",
    ratio: "1/1",
    series: "sakura",
    no: "04",
    title: "花の影",
    date: "2026.04.18",
    place: "鎌倉"
  },
  {
    file: "assets/photos/water-hq.jpg",
    ratio: "3/2",
    series: "empty",
    no: "01",
    title: "水面",
    date: "2026.03.05",
    place: "能取湖"
  },
  {
    file: "assets/photos/empty-02-hq.jpg",
    ratio: "3/2",
    series: "empty",
    no: "02",
    title: "空のベンチ",
    date: "2026.04.20",
    place: "札幌"
  },
  {
    file: "assets/photos/empty-03-hq.jpg",
    ratio: "2/3",
    series: "empty",
    no: "03",
    title: "風とカーテン",
    date: "2026.06.02",
    place: "鎌倉"
  },
  {
    file: "assets/photos/empty-04-hq.jpg",
    ratio: "1/1",
    series: "empty",
    no: "04",
    title: "雨上がり",
    date: "2026.06.21",
    place: "札幌"
  },
  {
    file: "assets/photos/ether-01-hq.jpg",
    ratio: "3/2",
    series: "ether",
    no: "01",
    title: "麦の波",
    date: "2026.07.14",
    place: "美瑛"
  },
  {
    file: "assets/photos/ether-02-hq.jpg",
    ratio: "2/3",
    series: "ether",
    no: "02",
    title: "穂の光",
    date: "2026.07.14",
    place: "美瑛"
  },
  {
    file: "assets/photos/ether-03-hq.jpg",
    ratio: "1/1",
    series: "ether",
    no: "03",
    title: "木の下で",
    date: "2026.07.21",
    place: "美瑛"
  },
  {
    file: "assets/photos/ether-04-hq.jpg",
    ratio: "3/2",
    series: "ether",
    no: "04",
    title: "遠い山",
    date: "2026.07.28",
    place: "美瑛"
  },
  {
    file: "assets/photos/daily-01-hq.jpg",
    ratio: "3/2",
    series: "daily",
    no: "01",
    title: "ホーム",
    date: "2026.05.09",
    place: "札幌"
  },
  {
    file: "assets/photos/daily-02-hq.jpg",
    ratio: "2/3",
    series: "daily",
    no: "02",
    title: "廊下",
    date: "2026.05.12",
    place: "札幌"
  },
  {
    file: "assets/photos/daily-03-hq.jpg",
    ratio: "3/2",
    series: "daily",
    no: "03",
    title: "住宅街",
    date: "2026.05.16",
    place: "札幌"
  },
  {
    file: "assets/photos/daily-04-hq.jpg",
    ratio: "2/3",
    series: "daily",
    no: "04",
    title: "午後の教室",
    date: "2026.05.20",
    place: "札幌"
  },
  {
    file: "assets/photos/daily-05-hq.jpg",
    ratio: "3/2",
    series: "daily",
    no: "05",
    title: "土手の夕暮れ",
    date: "2026.05.27",
    place: "札幌"
  }
];
