# Folio · 外刊精读

运行 node build.cjs 后，打开 dist/index.html 即可使用。个人导入、笔记和复习数据只写入当前浏览器。文件版和网页版本地记录各自独立。

GitHub Pages 使用 GitHub Actions 发布。每天 UTC 22:17 抓取三份 RSS，保留最近一次成功的目录。可在 Actions → Folio Daily → Run workflow 手动刷新。每次最多翻译 3 篇，筛选不到新稿时只更新目录。若运行失败，网站继续提供上次发布的版本。

[Global Voices](https://globalvoices.org/about/global-voices-attribution-policy/) 原创稿按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 署名，来源和作者见文章顶部。排除识别出的合作转载、图片、独立引用等，自动规则不能代替人工审核。英译中采用 Argos en-zh 1.9 模型和 CTranslate2，依据词表标注。机译可能有误。ScienceDaily 和 NASA 只链接原站。其余期刊为静态选编。

本机手动更新需 Python 3.12、curl 和 Node 22 以上。执行 pip install beautifulsoup4 ctranslate2 sentencepiece，再执行 python daily.py 和 node build.cjs。daily.json 中的文章按新增顺序保留，请勿重新排序，以免影响进度对应。
