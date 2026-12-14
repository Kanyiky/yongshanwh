# 旧设计残留审计

对照对象是仓库里的实际文件，不是任务说明。

- 旧版 A：`main` 的 `46e4dd89ead47766e9daaaa4d3fc9a9fd585f679`
- 旧版 B：tag `cursor/before-oriental-index-1aa6`，即 `0ab0241`
- 当前：`cb39114`（「暂停前保存」）。本文件写于典籍库样板改动之前，描述的是这一提交。

判定只有两种。「只是换皮肤」指外层容器、列表或表单组件、内容顺序、交互步骤仍是旧的，当前改动主要是顶栏和颜色。「结构已重做」指页面上的区域划分或阅读顺序换过，并在下面写明哪一段 DOM 是新的、哪一段脚本仍是旧的。

## 总述

三个入口目录的网格彼此不同，不是同一套卡片换底色：

- 典籍库是 `div.oi-lib-grid` 三栏，样式在 `css/oi.css:115`
- 研习院是 `main.oi-path` 纵向路径，样式在 `css/oi.css:164`
- 观象台是 `main.oi-catalog` 编号行，样式在 `css/oi.css:190`

这三页都用 `header.oi-bar` 加 `nav.oi-links`（例如 `index.html:12`）。底色分别是纸、松绿、夜色，但顶栏是同一组件。

已经存在于 `0ab0241` 的内页，多数只把 `header.moon-nav` 换成 `header.oi-bar`，主体仍调用 `css/observatory.css` 的 `.folio`、`.paper-form`、`.reading`，或 `div.app` / `aside.sidebar` / `main.main`。五术典藏、玄机、典籍进阶、关于、知识、综合，以及紫微、姻缘、财运、周易的输入页，属于这一类。

全站仍在引用的旧文件（当前 HTML 的 `link` / `script`，不是注释）：

- `js/site/chrome.js`：紫微、姻缘、财运、周易输入页仍加载。脚本只处理 `.moon-nav, .topbar, .sidebar` 的滚动类，以及 `.reopen`（`js/site/chrome.js:4`、`js/site/chrome.js:13`）。这些页的顶栏已经不是 `.moon-nav`，滚动逻辑对不上新顶栏。
- `js/site/frame.js`：玄机、典籍进阶、关于、知识、综合、声明、隐私，以及上述四个输入页仍加载。
- `css/style.css`、`css/mobile.css`、`css/nav-transition.css`、`css/modules.css`、`css/neo-archive.css`、`css/observatory-archive.css`、`css/collection-list.css`：典藏、玄机、典籍进阶仍整组挂上。
- `css/observatory.css`：输入页、报告页、关于、知识、综合仍用它的布局规则，而不只是颜色。`.folio` 在 `css/observatory.css:294`，`.paper-form, .ink-form` 在 `css/observatory.css:319`，`.report-layout` 在 `css/observatory.css:375`，`.reading` 在 `css/observatory.css:421`。
- `css/teach.css`：五行、干支、六十四卦、典籍进阶仍用它画旧的演练块。

## 首页 `/`

- 旧版布局组件：A 是 `div.app` > `aside.sidebar` > `main.main` > `section.page` > `div.home-hero`，样式 `css/style.css`。B 是 `header.moon-nav`、`section.hero`、`section.info-strip`、`section.path#spectrum`（`0ab0241:index.html:12`、`0ab0241:index.html:41`、`0ab0241:index.html:57`、`0ab0241:index.html:62`），样式只有 `css/observatory.css`。
- 当前布局组件：`header.oi-bar`、`main.oi-cover`、`section.oi-spaces`、`footer.oi-foot`（`index.html:12`、`index.html:23`、`index.html:36`、`index.html:41`）。样式 `css/fonts.css`、`css/oi.css`。脚本 `js/site/compass.js`、`js/site/oi.js`。没有 `chrome.js`、`frame.js`、`style.css`、`observatory.css`。
- 旧版内容排列：B 是标语和罗盘的通栏首屏，下面信息条，再下面光谱路径。A 是侧栏加首页英雄区。
- 当前内容排列：左文右罗盘，下方三条不等位的入口（`index.html:36` 起，`css/oi.css:89` 的三列网格，以及 `.space-study` 的 `margin-top: 48px` 在 `css/oi.css:106`）。
- 旧版交互：B 的顶栏链到各工具；罗盘由 `js/site/compass.js` 绘制。
- 当前交互：顶栏四个链接；一个入口链到典籍库（`index.html:29`）；罗盘仍是 `js/site/compass.js`（`index.html:46`）。
- 修改的文件：`index.html`、`css/oi.css`、`js/site/oi.js`。罗盘脚本沿用。
- 判定：**结构已重做**。依据是 `section.hero`、`section.info-strip`、`section.path` 不在当前 `index.html` 里，主区域换成 `oi-cover` 和 `oi-spaces`。罗盘绘制脚本没有换。

## 典籍库检索 `/library/`

- 旧版布局组件：A 和 B 都没有这个路径。
- 当前布局组件：`header.oi-bar`、`div.oi-lib-grid`、`aside.oi-index`、中间检索、`aside.oi-meta`（`library/index.html:12`、`library/index.html:23`、`library/index.html:24`、`library/index.html:53`、`library/index.html:59`）。样式 `css/oi.css` 的 `.oi-lib-grid`（`css/oi.css:115`，列宽 `200px minmax(0, 1fr) 240px`）。脚本 `js/site/library.js`、`js/site/oi.js`。不加载 `chrome.js` 或 `observatory.css`。
- 旧版内容排列：无此页。站内最接近的旧检索是五术典藏的 `search-box` + `category-grid` + `resource-list`，见下一节。典籍库没有使用这三项 class。
- 当前内容排列：左索引和筛选，中栏搜索框和 `.hit` 列表，右栏版本说明和研习链接。
- 旧版交互：无。
- 当前交互：输入写入 `?q=`，`js/site/library.js:96` 起。命中链到 `library/zhouyi/?n=` 或分类书目页（`js/site/library.js:44`、`js/site/library.js:56`），阅读不在本页打开。空查询会列出各卦卦辞（`js/site/library.js:42`）。
- 修改的文件：`library/index.html`、`js/site/library.js`、`css/oi.css`。数据仍是 `js/yili/zhouyi-text.js` 和 `js/data.js`。
- 判定：**结构已重做**。依据是这条路径在 A、B 都不存在，DOM 也不是典藏的 `category-grid` / `resource-list`。它仍是顶栏加三栏加竖向命中列表，和下面「周易阅读」一样套了全站 `oi-bar`。

## 周易阅读 `/library/zhouyi/`

- 旧版布局组件：A 和 B 都没有这个路径。
- 当前布局组件：`header.oi-bar`、`div.read-sheet`、`aside.read-side`、`div.read-main`（`library/zhouyi/index.html:11`、`library/zhouyi/index.html:22`）。`.read-sheet` 在 `css/oi.css:134`，两列 `280px` 加正文。
- 旧版内容排列：无此页。
- 当前内容排列：左卦内目录，右卦名、卦辞、白话、彖传、象传、爻辞。由 `js/site/zhouyi-read.js:10` 起拼进 `#gua`。
- 旧版交互：无。
- 当前交互：读 `?n=` 打开一卦（`js/site/zhouyi-read.js:7`）。白话来自 `js/yili/baihua.js`，经文来自 `ZHOUYI`。
- 修改的文件：`library/zhouyi/index.html`、`js/site/zhouyi-read.js`。
- 判定：**结构已重做**。依据是新路径、新的两栏 DOM。外壳仍是和其他页相同的 `oi-bar`，阅读样式写在共用的 `css/oi.css`。

## 五术典藏列表 `/collection/` 与分类页

- 旧版布局组件：A 的 `collection/index.html:432` 是 `div.app`，`:434` 是 `aside.sidebar`，`:463` 是 `div.search-box`，`:480` 是 `div.category-grid`，`:492` 是 `div.resource-list`。分类页以 `collection/ming/index.html` 为例，A 的 `:17` 是 `div.app`，`:43` 是 `div.search-box`，`:47` 是 `div.resource-list`。B 去掉了可见侧栏的主导航，列表容器还在：`div.app` > `main.main` > `search-box` > `category-grid` > `resource-list`。
- 当前布局组件：`collection/index.html:436` 的 `header.oi-bar` 加在 `:448` 的 `div.app` 外面。`:453` 仍是 `div.search-box.with-icon`，`:469` 仍是 `div.category-grid`，`:481` 仍是 `div.resource-list`。分类页 `collection/ming/index.html:21` 是 `oi-bar`，`:33` 是 `div.app`，`:35` 是 `div.page-header`，`:39` 是 `div.search-box`，`:43` 是 `div.resource-list`。九个分类页同一结构。
- 旧版内容排列：搜索，分类格子，资源列表。
- 当前内容排列：同样三截，上面多一条 `oi-bar`。
- 旧版交互：`js/data.js` 的 `resources` 填进 `#categoryGrid` 和 `#resourceList`，页内脚本按标题和简介过滤。
- 当前交互：同一段页内脚本，仍读 `resources`。分类页仍按 `category` 过滤后画 `#resourceList`。
- 修改的文件：`collection/index.html` 和九个分类页的头部。样式仍挂 `css/style.css`、`css/nav-transition.css`、`css/mobile.css`、`css/neo-archive.css`、`css/observatory.css`、`css/observatory-archive.css`，分类页另加 `css/collection-list.css`（`collection/ming/index.html:9` 起）。
- 判定：**只是换皮肤**。依据是 `search-box`、`category-grid`、`resource-list`、`div.app` 的顺序还在，`46e4dd8:collection/index.html:463` 与当前 `collection/index.html:453` 是同一块搜索框。

## 研习院路径 `/yili/`

- 旧版布局组件：A 是 `div.app` > `aside.sidebar` > `header.page-header` > `div.visual-grid`。B 在 `0ab0241:yili/index.html:48` 仍是 `aside.sidebar`，`:58` 是 `header.page-header`，`:66` 是 `div.visual-grid`，外面再套 `header.moon-nav`。样式含 `css/style.css`、`css/modules.css`。
- 当前布局组件：`header.oi-bar`、`main.oi-path`（`yili/index.html:13`、`yili/index.html:24`）。没有 `div.app`、`sidebar`、`visual-grid`。样式只有 `css/fonts.css` 和 `css/oi.css`。
- 旧版内容排列：页题下面一排课程格子。
- 当前内容排列：标题下六条 `a.path-node`（`yili/index.html:29` 至 `yili/index.html:34`），偶数条用 `css/oi.css:170` 错开。
- 旧版交互：点格子进入课程。
- 当前交互：点路径进入课程。页脚按钮写入 `localStorage` 键 `yongshan-study-v1`（`yili/index.html:48` 附近的脚本）。这条进度不是旧版格子页上的流程。
- 修改的文件：`yili/index.html`、`css/oi.css`。
- 判定：**结构已重做**。依据是 `visual-grid` 和 `sidebar` 已从 `yili/index.html` 去掉，换成 `path-node` 列表。

## 四门课

五行 `/yili/wuxing/`、干支 `/yili/ganzhi/`、六十四卦 `/yili/gua/`、十神 `/yili/shishen/`。前三门在 A、B 已有；十神是新路径。

- 旧版布局组件：B 的五行页 `0ab0241:yili/wuxing/index.html:49` 是 `aside.sidebar`，`:59` 是 `header.page-header`，正文是原来的 `div.wuxing-layout`。干支是 `div.gz-wheel`，卦是 `section.teach#gua-teach`。样式含 `css/style.css`、`css/teach.css`。脚本是 `js/yili/wuxing-view.js`、`js/yili/ganzhi-view.js`、`js/yili/gua-view.js`。
- 当前布局组件：`div.course` > `article.course-main` > `nav.course-toc` > 六个 `section`（五行页 `yili/wuxing/index.html:23` 起）。样式 `css/teach.css` 仍在五行、干支、卦三页的 `link` 里。十神页不挂 `teach.css`（`yili/shishen/index.html:7` 起只有 `fonts.css` 和 `oi.css`）。
- 旧版内容排列：页题后直接是演练图、轮或卦板。
- 当前内容排列：概念、古籍原文、现代释义、实际案例、练习题、延伸阅读。五行的 `div.wuxing-layout` 放在 `#case` 里（`yili/wuxing/index.html:50`）。干支轮、卦板同样留在案例节。十神没有旧页可对照，段落顺序和前三门相同。
- 旧版交互：点图、转轮、点卦，由上述三个 view 脚本负责。
- 当前交互：章节锚点是新的。案例节里的点选仍调用原来的 `wuxing-view.js`、`ganzhi-view.js`、`gua-view.js`。十神的判分在页内脚本调用 `BaziCore.chart`（`yili/shishen/index.html:81`）。「记下本节」写入与路径页相同的本地键。
- 修改的文件：四个 `index.html`。三个 view 脚本和 `css/teach.css` 仍被引用，不是这次新写的布局。
- 判定：**结构已重做**。依据是侧栏和 `page-header` 换成 `course` / `course-toc` / 六节，这四页的阅读顺序不再是「标题然后一块演练」。演练图本身仍由旧脚本画在 `#case` 里，所以案例区看起来会像旧课。

典籍进阶 `/yili/dianji/` 不在这四门里，但挂在研习院路径上。当前 `yili/dianji/index.html:31` 仍是 `div.app`，`:32` 是 `aside.sidebar`，`:42` 是 `header.page-header`，`:50` 是 `div#stages`。脚本仍是 `js/yili/quiz.js`、`js/nav-transition.js`、`js/mobile-nav.js`、`js/site/frame.js`。判定：**只是换皮肤**。上面多了 `header.oi-bar`（`yili/dianji/index.html:21`），分阶阅读的容器没换。

## 观象台目录 `/guanxiang/`

- 旧版布局组件：A 和 B 都没有这个路径。B 的工具入口在首页路径和各工具自己的顶栏里。
- 当前布局组件：`header.oi-bar`、`main.oi-catalog`（`guanxiang/index.html:12`、`guanxiang/index.html:23`）。七行 `a.row`（`guanxiang/index.html:27` 至 `guanxiang/index.html:33`）。样式 `.oi-catalog` 在 `css/oi.css:190`。不加载 `observatory.css`。
- 旧版内容排列：无此目录页。
- 当前内容排列：编号、工具名、一句说明，一行一条。
- 旧版交互：从首页或顶栏直接进工具。
- 当前交互：点行进入对应输入页。综合行进 `/zonghe/`，该页声明没有总论。
- 修改的文件：`guanxiang/index.html`、`css/oi.css`。
- 判定：**结构已重做**。依据是新路径，DOM 是编号目录而不是 `visual-grid` 或 `folio`。它和研习院都是「编号加一行字」，但研习院用 `path-node` 且带本地进度，观象台用 `a.row` 且没有进度，两套标记写在 `css/oi.css` 的不同规则里。

## 输入页

### 八字 `/bazi/`

- 旧版布局组件：B 的 `0ab0241:bazi/index.html:12` 是 `header.moon-nav`，`:40` 是 `main.tool.folio`，`:44` 是 `form.paper-form`，带 `data-wizard` 和 `data-sheet`。
- 当前布局组件：`header.oi-bar`（`bazi/index.html:13`），`main.oi-split`（`bazi/index.html:24`），表单仍是 `form.paper-form` 且仍带 `data-wizard data-sheet`（`bazi/index.html:26`）。样式仍有 `css/observatory.css`。脚本仍是 `js/site/birth-form.js`、`js/site/flow.js`、`js/site/bazi-view.js`。`frame.js` 和 `chrome.js` 已从这一页的 script 列表去掉。
- 旧版内容排列：标题，然后出生、时辰、开关。结果画在同一页的 `#bazi-report`。
- 当前内容排列：左表单、右 `aside.oi-note`（`bazi/index.html:77`）。字段分组仍是 `div.band`、`div.date-line`、`div.time-line`、`div.checks`。
- 旧版交互：`flow.js` 先核对再提交，`bazi-view.js` 在本页画出报告。
- 当前交互：核对步骤仍由 `js/site/flow.js:33` 插入 `div.wizard-bar`。提交后 `js/site/bazi-view.js` 改成跳到 `report/?…`。
- 判定：**只是换皮肤**。依据是表单 class、`data-wizard` 和 `observatory.css` 的 `.paper-form`（`css/observatory.css:319`）没换，字段顺序没换。变掉的是顶栏，以及多了一栏说明、结果改跳地址。

### 紫微 `/ziwei/`、姻缘 `/yinyuan/`、财运 `/caiyun/`、周易 `/zhouyi/`

- 旧版布局组件：B 四页都是 `header.moon-nav`（`0ab0241` 各页第 12 行）和 `main.tool.folio`（各页第 40 行）。
- 当前布局组件：四页仍是 `main.tool.folio`（`ziwei/index.html:24`、`yinyuan/index.html:24`、`caiyun/index.html:24`、`zhouyi/index.html:24`）。紫微和周易的表单仍是 `form.ink-form`（`ziwei/index.html:28`、`zhouyi/index.html:28`）。财运仍是 `form.paper-form`（`caiyun/index.html:29`）。姻缘仍有 `div.mode-row`（`yinyuan/index.html:28`）。四页都还加载 `js/site/frame.js` 和 `js/site/chrome.js`。
- 旧版内容排列：短标题、说明、表单、页内报告。
- 当前内容排列：同一顺序。`css/oi.css` 在宽屏把 `.folio` 的标题放到右列（`css/oi.css:348` 起），窄屏改回单列（`css/oi.css:343`）。网格规则的来源仍是 `.folio`（`css/observatory.css:294`）。
- 旧版交互：向导后在本页出结果。
- 当前交互：向导仍是 `flow.js`。八字系的财运、姻缘个人盘改为跳报告地址；紫微、周易的视图脚本同样改为跳 `report/`。合盘表单仍在姻缘页。
- 判定：**只是换皮肤**。依据是 `main.tool.folio` 从 `0ab0241` 第 40 行原样留在当前第 24 行，表单 class 未换。

综合 `/zonghe/` 不是输入页。B 和当前都是 `main.reading`（当前 `zonghe/index.html:24`）。判定放在文末「其余阅读页」。

## 三个报告页

`/bazi/report/`、`/ziwei/report/`、`/zhouyi/report/` 在 A 和 B 都不存在。当前外壳是 `header.oi-bar` 加一个空的 `div.report`（`bazi/report/index.html:12` 起）。

报告正文不在 HTML 里。八字由 `js/site/bazi-view.js:58` 写入 `header.report-cover`，`:92` 写入 `aside.chapter-rail`，`:114` 写入 `div.report-layout`。这三套 class 的网格在 `css/observatory.css:375`。紫微报告由 `js/site/ziwei-view.js` 写入同一个 `report-cover` / `report-body`。周易报告页的内联脚本同样写 `report-cover` 和 `report-body`（`zhouyi/report/index.html` 的脚本）。

- 旧版交互：结果出现在输入页的 `.report` 里，用的就是这些 class。
- 当前交互：输入页跳到带查询串的报告地址，再调用同一段渲染。
- 判定：**只是换皮肤**。依据是新的只是网址和 `oi-bar`；封面、目录轨、浅纸正文的 class 和 `observatory.css` 规则是输入页原来那一套。

## 玄机及同类旧壳

### 玄机目录 `/xuanji/` 与玄机八字 `/xuanji/bazi/`

- 旧版布局组件：A 是 `div.app` > `aside.sidebar` > `header.page-header` > `div.visual-grid.five`。B 在此外面加 `header.moon-nav`，`div.app` 仍在。
- 当前布局组件：`xuanji/index.html:20` 的 `header.oi-bar`，`:30` 的 `div.app`，`:31` 的 `aside.sidebar`，`:41` 的 `header.page-header`，`:50` 的 `div.visual-grid.five`。玄机八字仍是 `div.app` 里的 `form.tool-form#bazi-form`。
- 旧版内容排列：说明折页，然后五块入口。八字页是页题加排盘表单。
- 当前内容排列：相同，上面多 `oi-bar`。
- 旧版交互：`js/nav-transition.js`、`js/mobile-nav.js`，八字由 `js/xuanji/bazi-view.js` 在 `#bazi-out` 画盘。
- 当前交互：这些脚本都还在（`xuanji/index.html:146` 起，`xuanji/bazi/index.html:76` 起）。另外加载 `js/site/frame.js`。
- 样式仍包括 `css/style.css`、`css/modules.css`、`css/mobile.css`、`css/neo-archive.css`、`css/observatory-archive.css`。`observatory-archive.css:23` 把 `.sidebar` 和 `label.menu-btn` 设为 `display: none`，所以侧栏在 DOM 里，画面上被藏起来。
- 判定：**只是换皮肤**。依据是 `div.app`、`aside.sidebar`、`visual-grid`、`tool-form` 还在原位。

六爻、六壬、紫微玄机页、核对页与玄机目录同一外壳，这里不逐页重复。

### 关于、知识、综合、声明、隐私

- 旧版布局组件：B 的关于、知识、综合是 `header.moon-nav` 加 `main.reading`（`div.reading-title`、`div.reading-copy`，知识页还有 `div.reading-list`）。
- 当前布局组件：`about/index.html:23`、`zhishi/index.html`、`zonghe/index.html:24` 仍是 `main.reading`。样式来自 `css/observatory.css:421`。脚本仍有 `js/site/frame.js`。
- 旧版内容排列：左题右文，或题下一条书目。
- 当前内容排列：同一 `reading` 网格。声明和隐私是短文，外壳同样是 `oi-bar` 加 `observatory.css`。
- 判定：**只是换皮肤**。依据是 `main.reading` 从 B 留到当前，变的是把 `moon-nav` 换成 `oi-bar`。

## 三个入口是否各用一套组织

是三个目录页，不是一个模板换颜色。证据是三套互不包含的容器：`oi-lib-grid`（`css/oi.css:115`）、`oi-path`（`css/oi.css:164`）、`oi-catalog`（`css/oi.css:190`）。

下面的内页没有跟着分开。观象台点进去的紫微、姻缘、财运、周易仍共用 `main.tool.folio`。四门课共用 `div.course`。典藏和玄机共用 `div.app`。阅读页共用 `main.reading`。报告页共用 `report-layout`。

所以：目录层的网格换过；多数已有页面的容器、列表、表单和交互步骤还是 `0ab0241` 或 `46e4dd8` 的那一套，外面套了 `oi-bar`。
