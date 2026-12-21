const fs=require('fs'), r=f=>fs.readFileSync(f,'utf8')
const feed=JSON.parse(r('daily.json'))
for(const a of feed.articles){
 if(!/^https:\/\/globalvoices\.org\//.test(a.url)||!a.by||!a.p.length||!a.p.every(([en,zh])=>en&&zh))throw Error('Invalid article')
}
if(new Set(feed.articles.map(x=>x.url)).size!==feed.articles.length)throw Error('Duplicate')
const s=r('index.html').replace('/*DATA*/',()=>r('data.js')+'\nconst daily='+JSON.stringify(feed).replaceAll('<','\\u003c')+';\n').replace('/*APP*/',()=>r('app.js'))
new Function(s.split('<script>')[1].split('</script>')[0])
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',s)

