const fs=require('fs'), r=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const feed=JSON.parse(r('daily.json'))
for(const a of feed.articles){
 const permitted=a.kind==='abstract'
 ? /^https:\/\/doi\.org\/10\.(1186|1057|1038)\/[a-z0-9.-]+$/.test(a.url)&&a.license==='https://creativecommons.org/licenses/by/4.0/'&&a.issn
 : a.m==='Our World in Data'?a.kind==='feature'&&/^https:\/\/ourworldindata\.org\/[a-z0-9-]+$/.test(a.url)&&a.license==='https://creativecommons.org/licenses/by/4.0/'
 : a.m==='Global Voices'&&/^https:\/\/globalvoices\.org\//.test(a.url)
 if(!permitted||!a.by||!a.p.length||!a.p.every(([en,zh])=>en&&zh))throw Error('Invalid article')
}
if(new Set(feed.articles.map(x=>x.url)).size!==feed.articles.length)throw Error('Duplicate')
const dict=require('zlib').gunzipSync(fs.readFileSync('lex.json.gz')).toString()
const syntax=JSON.parse(r('syntax.json'))
if(Object.keys(syntax).length!==feed.articles.length+3)throw Error('Run python syntax.py first')
const bank=JSON.parse(r('questions.json'))
for(const [id,rows] of Object.entries(bank)){
 if(rows.length!==5||rows.some(q=>q.length!==8||!syntax[id]?.[+q[0]-1]||new Set(q.slice(3,7)).size!==4))throw Error('Invalid questions '+id)
}
const briefs=JSON.parse(r('briefs.json'))
for(const x of [...feed.articles,...require('vm').runInNewContext(r('data.js')+';seed')]){
 const b=briefs[x.url]
 if(!b)throw Error('Missing brief '+x.url)
 if(b.key!==require('crypto').createHash('sha256').update(JSON.stringify(x.p.map(p=>p[0]))).digest('hex')){throw Error('Outdated brief '+x.url)}
 if(b.rows.length!==x.p.length||b.rows.some(v=>!/[一-龥]/.test(v)))throw Error('Incomplete brief '+x.url)
}
fs.mkdirSync('dist/text',{recursive:true})
require('./editions.cjs')(feed,syntax,briefs,process.argv.includes('--local'))
for(const f of ['Newsreader-LICENSE.txt','newsreader.woff2'])fs.copyFileSync(f,'dist/'+f)
const s=r('index.html').replace('</style>',r('reading.css')+'\n'+r('home.css')+'\n'+r('library.css')+'\n'+r('options.css')+'</style>').replace('/*DATA*/',()=>r('data.js')+'\nconst daily='+JSON.stringify(feed).replaceAll('<','\\u003c')+';\n').replace('/*APP*/',()=>"const syntax="+JSON.stringify(syntax).replaceAll('<','\\u003c')+";\n"+r('app.js').replace('/*STUDY*/',()=> 'const exam='+r('exam.json')+';\n'+r('study.js')).replace('/*HOME*/',()=>'const manualQuestions='+JSON.stringify(bank)+';\n'+r('reflect.js')+'\n'+r('covers.js')+'\n'+r('coach.js')+'\n'+r('practice.js')+'\n'+r('guides.js')+'\n'+'const briefs='+JSON.stringify(briefs).replaceAll('<','\\u003c')+';'+r('workshop.js')+'\n'+r('library.js')+'\n'+r('home.js')+'\n'+r('magazine.js')+'\n'+r('encounters.js')+'\n'+r('fade.js'))+"\n"+r('reading.js'))
new Function(s.split('<script>')[1].split('</script>')[0])
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',s)


const words=JSON.parse(dict)
const shards=Object.create(null)
for(const [k,v] of Object.entries(words)){
 const shard=shards[k[0]]??=Object.create(null)
 shard[k]=v
 if(typeof v==='string'&&Object.hasOwn(words,v))shard[v]=words[v]
}
for(const k in shards)fs.writeFileSync('dist/words-'+k+'.json',JSON.stringify(shards[k]))
fs.copyFileSync('ECDICT-LICENSE.txt','dist/ECDICT-LICENSE.txt')
if(process.argv.includes('--local'))fs.writeFileSync('../../outputs/options.html',s.replace('</head>', '</head>').replace('<main>', '<center style="padding:8px;background:#e8ede8"><a href="https://yiz81855-bit.github.io/folio-reader/" target=_blank rel=noopener>本机快照 · 打开每日更新版 ↗</a></center><main>').replace('</script></html>',()=>'</script><script type="application/json" id="localDict">'+dict.replaceAll('<','\\u003c')+'</script><!-- '+r('ECDICT-LICENSE.txt')+' --></html>'))
