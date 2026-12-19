# 霍金斯档案馆 · Hawkins Archive

[进入《怪奇物语》中文专题站](https://intelligent-guoxin.github.io/hawkins-archive/)

从 1983 年失踪的男孩开始，跟着霍金斯的伙伴们走完五季故事。本站为非官方剧集导览，包含 AI 辅助创作的插画与改编漫画。章节小标题由本站自拟，漫画气泡为情境改写。

![霍金斯的夜空](media/share.jpg)

## 从哪里开始

- [霍金斯地图](https://intelligent-guoxin.github.io/hawkins-archive/#map)收录 24 个镇内地点和 6 个镇外或异界场景。底图是为剧情导览绘制的示意图，地标位置与距离并非官方地理设定。可以按年份过滤、点选标记，放大后拖动地图，或直接从地点列表选择。
- 试试[拜尔斯家的彩灯](https://intelligent-guoxin.github.io/hawkins-archive/#map/byers/S01E03)和[星庭商场的地下设施](https://intelligent-guoxin.github.io/hawkins-archive/#map/starcourt/S03E05)。在地点档案切换集数，点漫画打开相应分镜，点头像了解人物。用「定位时间线」跳到对应事件，点击事件上的地点名即可返回地图。可通过地点旁的链接按钮分享选中的场景。
- [交互时间线](https://intelligent-guoxin.github.io/hawkins-archive/#timeline)以各季主线发生的年份串起 1983 至 1987 年的 42 个事件。可按年份跳转，按人物、主题筛选，收藏感兴趣的事件，或让「随机事件」带你重温一幕。
- 打开[红雾中的随身听](https://intelligent-guoxin.github.io/hawkins-archive/#event/S04E04)试试。点击头像查看人物档案，展开「相关事件」可沿个人经历继续阅读。解锁分镜后，点选格号或在手机上左右滑动画面可以翻看该集全部六格。复制链接不会分享个人的解锁状态。
- 初次观看可从[第一季](https://intelligent-guoxin.github.io/hawkins-archive/#season/1)开始。防剧透默认开启，单篇解锁只影响当前阅读内容。后续剧集的开场介绍会涉及前情。
- [人物关系图](https://intelligent-guoxin.github.io/hawkins-archive/#network/1)支持切换中心人物。32 份档案按身份分列，人物长图合并为 31 篇。
- [逐集漫画](https://intelligent-guoxin.github.io/hawkins-archive/#comics)覆盖五季 42 集。每集均有六格漫画和文字版剧情，书架另收录五张分季长图和人物故事。全员图鉴可从人物关系图打开。
- 按 `/` 搜索，`Esc` 关闭窗口，左右方向键翻页。打开档案后可以复制地址栏链接分享，防剧透偏好、事件收藏和阅读记录仅保存在本机浏览器。

## 本地预览与发布

项目使用原生 HTML、CSS 和 JavaScript，无需构建、数据库或 API 密钥。可在仓库根目录运行以下命令，再访问 [本地预览](http://localhost:8080)。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

GitHub Pages 的发布源为 `main` 分支根目录，`.nojekyll` 保留纯静态发布方式。资源使用相对路径。若迁移站点，请同步更新 `index.html` 的社交分享图地址和本文档链接。

| 文件 | 内容 |
| --- | --- |
| `index.html` | 首页、导航和阅读窗口 |
| `styles.css`、`reader.css` | 视觉样式、阅读器与响应式布局 |
| `archive-data.js` | 各季和分集资料、人物关系、世界观与剧透分层 |
| `timeline-data.js` | 每集的事件、出场人物、剧透人物和六个分镜的纵向偏移量，偏移量以长图宽度为单位 |
| `timeline.js`、`timeline.css` | 时间线、筛选、收藏、分镜阅读与进度 |
| `places.js` | 30 个地点和 42 个主线事件的 49 组关联，含同集不同地点的剧情和人物 |
| `atlas.js`、`atlas.css`、`media/town.webp` | 地图交互、地点档案、年份筛选、时间线定位和手绘风示意底图 |
| `app.js` | 搜索、阅读器、链接导航和 Web Audio 环境音 |
| `media/` | 插画、头像、海报和按需加载的 WebP 长图 |
| `fonts/` | 本地字体子集和随附的 SIL Open Font License |

## 资料

本项目与 Netflix 及主创团队无隶属关系，相关剧名、角色和商标归各权利人所有。可前往 [Netflix](https://www.netflix.com/title/80057281) 观看剧集。剧情参考 Netflix Tudum 的[第一季](https://www.netflix.com/tudum/articles/stranger-things-season-1-recap)、[第二季](https://www.netflix.com/tudum/articles/stranger-things-season-2-recap)、[第三季](https://www.netflix.com/tudum/articles/stranger-things-season-3-recap)、[第四季](https://www.netflix.com/tudum/articles/stranger-things-season-4-recap)回顾和[第五季结局解读](https://www.netflix.com/tudum/articles/stranger-things-5-episode-8-ending-explained)。
