const fs=require('fs'),vm=require('vm'),crypto=require('crypto')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,1)+'\n')
const hash=x=>crypto.createHash('sha256').update(x).digest('hex').slice(0,20)
function publish(feed,syntax,briefs,local){
 const app=read('app.js'),study=read('study.js')
 const slice=(s,f,t)=>s.slice(s.indexOf(f),s.indexOf(t,s.indexOf(f)))
 const ctx={daily:feed,exam:JSON.parse(read('exam.json')),db:{read:{},mastery:{}}}
 const make=vm.runInNewContext(read('data.js')+'\n'+slice(app,'const lex=','const get=')+slice(app,'const ranks=','function badge')+slice(study,'const abbrClean','function coverage')+slice(read('home.js'),'const themes=','function home(')+'\n ;(x)=>[assess(x),vocab(x)]',ctx)
 const editions=fs.existsSync('issues.json')?JSON.parse(read('issues.json')):{ids:[],issues:[]}
 const now=new Date(),date=new Date(now.getTime()+28800000).toISOString().slice(0,10)
 const morph=JSON.parse(read('forms.json'))
 const selections=JSON.parse(read('selections.json'))
 const items=feed.articles.map((x,i)=>{
   const uid=hash(x.url),n=-1-i
   if(editions.ids[i]&&editions.ids[i]!==uid)throw Error('Existing article order changed at '+i)
   editions.ids[i]=uid
   if(!x.kind&&x.m==='Global Voices')x.kind='feature'
   x.uid=uid
   const [info,v]=make({...x,i:n})
   const {d,subject,logic,unique,quality,band}=info
   const meta={d,subject,logic,unique,quality,band}
   const pick=selections[x.url]
   if(pick){
     const {start,end,evidence,choices,answer}=pick
     const body=x.p.slice(start,end)
     const stats=make({...x,i:n,p:body})[0]
     if(start<0||end>x.p.length||!body[evidence-1]||choices.length!==3||!choices[answer]||
        stats.d.total<400||stats.d.total>450||
        pick.key!==crypto.createHash('sha256').update(JSON.stringify(x.p.map(p=>p[0]))).digest('hex'))
       throw Error('Review reading selection: '+x.url)
     x.selection={...pick,stats:{d:stats.d,band:stats.band}}
   }
   if(!local){
     const packet={p:x.p,syntax:syntax[n],forms:morph[n],brief:briefs[x.url]}
     const body=JSON.stringify(packet)
     x.file='text/'+uid+'-'+hash(body)+'.json'
     fs.writeFileSync('dist/'+x.file,body)
     delete syntax[n];delete briefs[x.url]
     x.p={length:x.p.length};x.meta=meta;x.freq=v
   }else x.forms=morph[n]
   return {...x,...meta}
 })
 if(items.filter(x=>x.selection).length!==Object.keys(selections).length)throw Error('Missing selection source')
 if(editions.ids.length!==items.length||new Set(editions.ids).size!==items.length)throw Error('Archive changed')
 const issues=editions.issues
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 const fresh=Object.values({...feed.feeds,...JSON.parse(read('catalog.json'))}).some(v=>v.date&&new Date(Date.parse(v.date)+28800000).toISOString().slice(0,10)===date)
 if((!issues.length||fresh||items.some(x=>x.added===date))&&!issues.some(e=>e.date===date)){
   const weekday=new Date(date).getUTCDay(),sunday=weekday===0
   const specials=['科技创新','心理行为','经济商业','人文文化','医学健康','自然环境']
   const topic=weekday===5?specials[Math.floor(Date.parse(date)/604800000)%specials.length]:''
   const pool=items.filter(x=>x.kind==='feature'&&x.d.total>=120&&x.unique>.78)
   const picks=[],past=issues.slice(-7).reverse()
   const themed=x=>x.subject===topic||topic==='医学健康'&&/food|diet|health/i.test(x.t)
   function score(x){
     const age=Math.max(0,(Date.parse(date)-Date.parse(x.date))/86400000)||90
     const seen=past.findIndex(e=>e.ids.includes(x.uid))
     return x.quality+30/(1+age/25)+(sunday?Math.min(x.d.total/65,17)+(/文化|社会|心理/.test(x.subject)?17:0):0)
       +(topic&&themed(x)?42:0)-(seen<0?0:110/(1+seen))
       -picks.filter(y=>y.subject===x.subject).length*20-picks.filter(y=>y.m===x.m).length*7
       -(picks.length===0&&past.some(e=>e.ids[0]===x.uid)?120:0)
   }
   while(pool.length&&picks.length<7){
     pool.sort((a,b)=>score(b)-score(a)||b.date.localeCompare(a.date))
     const x=pool.shift()
     if(!picks.some(y=>normalize(x.t)===normalize(y.t)))picks.push(x)
   }
   if(picks.length>=6)issues.push({date,created:now.toISOString(),ids:picks.map(x=>x.uid),label:sunday?'Sunday Edition':topic&&picks.some(themed)?topic+'特刊':'Daily Edition'})
 }
 if(!issues.length)throw Error('No complete edition')
 write('issues.json',editions)
 feed.issues=issues
 feed.catalog=JSON.parse(read('catalog.json'))
 feed.seedForms=[morph[0],morph[1],morph[2]]
}
module.exports=publish
