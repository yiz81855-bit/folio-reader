# options · 外刊精读

原站点及浏览器存储键 folio-v1 保持不变。导入文章、学习记录和个人偏好保存在本机，可从设置导出或恢复 JSON，恢复会替换本机数据。生词重逢按文章与段落记录，开始滚动、操作段落或朗读后，标记在可见区域停留约 1.8 秒或点击标记后记一次。旧收藏没有日期时保留未知状态。已掌握词默认不显示虚线。跨文章例句按需回查，中文对应到段。

## 构建与发布

使用 Node 22+、Python 3.12 和 curl。按 .github/workflows/daily.yml 安装 spaCy 和英文模型后运行 python syntax.py，再运行 node build.cjs 和 python -m http.server 8193 --directory dist，打开 http://localhost:8193/ 。线上版按需取回正文、词形、拆句和导读，请通过 HTTP 访问。IndexedDB 缓存内容寻址的公开文章包，禁用缓存时回退到网络。测试环境安装 Playwright 与 Edge 后运行 node optionsqa.cjs。

GitHub Actions 每天北京时间 06:17 触发，可能延迟，也支持手动运行和推送到 main。catalog.py 读取 sources.tsv，按来源独立更新标题与原文链接，不抓取这些文章的正文。catalog.json 的 ok 表示最近一次获取状态，失败时保留上次有效结果与日期。daily.py、brief_daily.py、syntax.py 负责原有授权筛选、翻译、中文导读、拆句和词形。自动导读存在误读风险。模型只在构建时运行，凭据不打包。

editions.cjs 在构建期按北京时间选取七篇，近期选中过的文章降权，周日侧重长文和人文，周五轮换专题。issues.json 的 ids 必须保留旧顺序，新文章只可追加。每期保存原始选文及生成时间，个人偏好仅改变显示顺序。若没有合适新文，可能会复选以往文章。只有确认更新时才发布新期。失败时保留最近成功版本。文章编号按来源 URL 的 SHA-256 前 20 位生成，旧学习记录仍以原位置查找。请勿删除或重排 daily.json 的旧文章。

Newsreader 字体来自 Fontsource，许可见 Newsreader-LICENSE.txt。编辑插画由 covers.js 绘制。目录链接不表示享有翻译或转载权限。

[Global Voices](https://globalvoices.org/about/global-voices-attribution-policy/) 原创稿按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 署名，来源和作者见文章顶部。排除识别出的合作转载、图片、独立引用等，自动规则不能代替人工审核。英译中采用 Argos en-zh 1.9 模型和 CTranslate2，依据词表标注。机译可能有误。ScienceDaily 和 NASA 只链接原站。其余期刊为静态选编。

本机手动更新需 Python 3.12、curl 和 Node 22 以上。执行 pip install beautifulsoup4 ctranslate2 sentencepiece，再执行 python daily.py 和 node build.cjs。daily.json 中的文章按新增顺序保留，请勿重新排序，以免影响进度对应。

## 划词与 AI 拆句

在英文段落里轻点或选词，支持读音、收藏、词形回查与附加笔记。词典使用 [ECDICT](https://github.com/skywind3000/ECDICT/tree/39cfb9672c0906b63569e0453c2e6abfb9ab182a) 的精简字段和派生词形，见 ECDICT-LICENSE.txt。网页版按需加载首字母分片。未收录的短语只列出逐词参考。

构建前还需按 .github/workflows/daily.yml 安装 spaCy 与 en_core_web_sm 3.8.0。在 python daily.py 之后执行 python syntax.py，再 node build.cjs。dist 请通过静态服务器访问。网站内置和每天新增的英文文章均用依存模型处理，中文说明采用规则映射。个人导入不上传，只有词典和手工标注。自动解析仅供学习参考。

## 备考阅读

exam.json 依据 ECDICT 的 cet6 和 ky 标签提取，保留部分无歧义的变形映射。该标签用于备考参考，非当年考试大纲的完整复刻。覆盖率按手工确认认识的英文词次除以总英文词次计算，未标记、明确不熟分开记录。词义与同义替换由 study.js 中的搭配规则匹配，不能替代逐句审校。个人掌握记录仍保存在当前浏览器。

### 双语研究摘要

journals.py 从 Crossref 获取出版方提交的摘要，只接受明确标为正式发表版（vor）、已生效的 CC BY 4.0 条目。保留作者、期刊、日期、DOI、许可，去除结构化小标题、重新分段并加中文机译。正文以原文为准。授权说明 https://creativecommons.org/licenses/by/4.0/ 。标题及部分术语可经人工调整。



### 外刊正文优先（取代上文的摘要补位策略）

每日优先从 Global Voices 和 Our World in Data 各选一篇，通过许可、原文完整性及长度检查后翻译。没有新稿时尝试往期报道，不用论文摘要补足数量。周日有一篇全文时可另加一篇授权摘要。并非每天都有可用新稿。正文库仅收录 kind=feature 的文章，原有记录保持顺序和编号。全文指英文文字正文，不含原网页图表、媒体、文献注释和导航。中文翻译非官方，原发日期见阅读页。

来源规则见 https://ourworldindata.org/faqs 和 https://globalvoices.org/about/global-voices-attribution-policy/ 。自动检查无法代替人工审核。新增来源要核对权利、署名、文章链接、许可链接和翻译声明。

### 2026-12-27 阅读版更新

- 首页优先显示续读和到期生词。按刊选读列出收藏、新增及全部有内容的刊物。正文的目录可按段首定位，Aa 打开已有排版偏好。
- 400–450 词视图仅选择有站内全文且实际英语词数在此区间的文章。难度沿用句长、长词占比的粗估，不能等同于英语一命题难度。
- 新增 [Science News](https://www.sciencenews.org/feed)、[Carbon Brief](https://www.carbonbrief.org/feed/) 和 [The Public Domain Review](https://publicdomainreview.org/rss.xml) 官方订阅源。仅索引标题、链接、日期、分类，版权归原出版方，不转载正文、配图或 RSS 摘要。后者只取 essay 和 collection。首次测试 Science News 的 RSS 可用，文章页对测试客户端返回 403。目录是构建时快照，更新失败保留缓存。
- 在安装工作流依赖和 Playwright 后，运行 `python syntax.py`、`node build.cjs`、`node archive-check.cjs`。在 dist 启动本地 HTTP 服务后，以 `CHROME_PATH=/path/to/chrome node optionsqa.cjs http://127.0.0.1:8193/` 测试四种视口及旧数据兼容性。

### 每周十篇精读

首页「400–450 词精读」现有 4 篇完整短文与 10 篇连续原文节选，均来自不同的站内文章。使用 [Global Voices](https://globalvoices.org/) 的 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 及 [Our World in Data](https://ourworldindata.org/faqs) 的 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 文字，保留作者、日期和原文链接。英文未改写，省略插图及注释，中文为站内译文。每篇一道自编题，答案与段落依据在作答后显示。按北京时间周一开始统计当周答过的不同文章，目标为十篇，不代表每周自动新增十篇。

`selections.json` 按原文 URL 记录站内段落区间（从零开始，右端不含）、题目及证据位置（从一开始，相对节选）。构建会核验英文正文摘要值和词数，沿用站内英语单词计数及难度估算规则。阅读节选不会把全文标记为读完。新增 [MIT News Research](https://news.mit.edu/rss/research) 只收录原刊标题与链接，版权归原刊。

### 英语一 Part A 阅读参照复核

本轮保留原 14 篇，新增 5 篇已核对许可和连续段落的原刊节选，合计 19 篇。按训练目的分为精读优先 10 篇和泛读热身 9 篇。精读放在前面，原文、段落及学习记录的 ID 均未调整。新增内容包括招聘歧视、社区法律援助、种子自主权、婚姻话语、食品排放。

参照为第三方公开转录 [2023](https://study.aseeker.bio/english/paper/2023_english1/)、[2024](https://study.aseeker.bio/english/paper/2024_english1/)、[2025](https://study.aseeker.bio/english/paper/2025_english1/) 各四篇。仅在分析时取 Text 1–4 的英文正文（卡片直接子元素 p.s），排除题干、选项和译文。未收录试卷。以下为各篇指标的中位数。

|样本|词数|平均句长|≥30 词的句数|≥7 字母的词占比|从句或补语相关依存标记数|
|---|---:|---:|---:|---:|---:|
|英语一 12 篇|421|22.6|4.5|28.8%|27.5|
|精读 10 篇|436.5|21.65|5|31.95%|25|
|泛读 9 篇|418|17.8|2|23.8%|19|

- 前四项使用 app.js 的 difficulty 函数，按段以 Intl.Segmenter 分句，排除数字，连字符词计一词。中位数基于各篇保留一位小数后的句长和长词占比。标题、专名、缩写和转录质量都会影响测量。
- 末列是额外核查。逐段用 spaCy en_core_web_sm 3.8.0 统计 relcl、advcl、ccomp、xcomp、csubj 标签总数。它包括非限定补语，不能视为精确从句数或嵌套深度，也不能说明生词难度。
- 人工复核以论证结构、概念区分、证据边界和跨段推理为主。文章若有大量机构名但主要要求提取事实，会放在泛读。精读组也含篇幅适中、句子较短但需要辨析推论的文章。题目仅为自编理解检查，没有考生实测或官方等值标定。
