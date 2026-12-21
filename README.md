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
