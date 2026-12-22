# Folio · 外刊精读

运行 node build.cjs 后，打开 dist/index.html 即可使用。个人导入、笔记和复习数据只写入当前浏览器。文件版和网页版本地记录各自独立。

GitHub Pages 使用 GitHub Actions 发布。每天 UTC 22:17 抓取三份 RSS，保留最近一次成功的目录。可在 Actions → Folio Daily → Run workflow 手动刷新。每次最多翻译 3 篇，筛选不到新稿时只更新目录。若运行失败，网站继续提供上次发布的版本。

[Global Voices](https://globalvoices.org/about/global-voices-attribution-policy/) 原创稿按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 署名，来源和作者见文章顶部。排除识别出的合作转载、图片、独立引用等，自动规则不能代替人工审核。英译中采用 Argos en-zh 1.9 模型和 CTranslate2，依据词表标注。机译可能有误。ScienceDaily 和 NASA 只链接原站。其余期刊为静态选编。

本机手动更新需 Python 3.12、curl 和 Node 22 以上。执行 pip install beautifulsoup4 ctranslate2 sentencepiece，再执行 python daily.py 和 node build.cjs。daily.json 中的文章按新增顺序保留，请勿重新排序，以免影响进度对应。

## 划词与 AI 拆句

在英文段落里轻点或选词，支持读音、收藏、词形回查与附加笔记。词典使用 [ECDICT](https://github.com/skywind3000/ECDICT/tree/39cfb9672c0906b63569e0453c2e6abfb9ab182a) 的精简字段和派生词形，见 ECDICT-LICENSE.txt。网页版按需加载首字母分片。未收录的短语只列出逐词参考。

构建前还需按 .github/workflows/daily.yml 安装 spaCy 与 en_core_web_sm 3.8.0。在 python daily.py 之后执行 python syntax.py，再 node build.cjs。dist 请通过静态服务器访问。网站内置和每天新增的英文文章均用依存模型处理，中文说明采用规则映射。个人导入不上传，只有词典和手工标注。自动解析仅供学习参考。

## 备考阅读

exam.json 依据 ECDICT 的 cet6 和 ky 标签提取，保留部分无歧义的变形映射。该标签用于备考参考，非当年考试大纲的完整复刻。覆盖率按手工确认认识的英文词次除以总英文词次计算，未标记、明确不熟分开记录。词义与同义替换由 study.js 中的搭配规则匹配，不能替代逐句审校。个人掌握记录仍保存在当前浏览器。

### 双语研究摘要

journals.py 从 Crossref 获取出版方提交的摘要，只接受明确标为正式发表版（vor）、已生效的 CC BY 4.0 条目。保留作者、期刊、日期、DOI、许可，去除结构化小标题、重新分段并加中文机译。正文以原文为准。授权说明 https://creativecommons.org/licenses/by/4.0/ 。标题及部分术语可经人工调整。

每日按北京时间去重，优先添加 Global Voices 和研究摘要，共至多两篇。无合格新稿时依次尝试 reserve.json 中尚未使用的预译条目和较早的期刊记录。备用稿由原始期刊条目按上述标准预筛，保留原发表日期。added 为站内入库日期。严禁重排或删除 daily.json 的 articles，旧记录依赖数组位置。新刊物须核实许可、加入 journals.py 的 ISSN 列表并核对 DOI 前缀白名单。

### 外刊正文优先（取代上文的摘要补位策略）

每日优先从 Global Voices 和 Our World in Data 各选一篇，通过许可、原文完整性及长度检查后翻译。没有新稿时尝试往期报道，不用论文摘要补足数量。周日有一篇全文时可另加一篇授权摘要。并非每天都有可用新稿。正文库仅收录 kind=feature 的文章，原有记录保持顺序和编号。全文指英文文字正文，不含原网页图表、媒体、文献注释和导航。中文翻译非官方，原发日期见阅读页。

来源规则见 https://ourworldindata.org/faqs 和 https://globalvoices.org/about/global-voices-attribution-policy/ 。自动检查无法代替人工审核。新增来源要核对权利、署名、文章链接、许可链接和翻译声明。
