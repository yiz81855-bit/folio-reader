let sectionKey='reading'
let fresh=false,topic='',spanKey='',order='fit'
const themes={
 '医学健康':'health|medical|medicine|patients?|disease|food|nutrition|cancer|hospital|diet|doctors?|obesity',
 '科技创新':'ai|artificial intelligence|digital|technology|robots?|internet|software',
 '教育成长':'education|students?|schools?|university|learning|teachers?',
 '心理行为':'psychology|emotions?|anxiety|memory|behavior|behaviour',
 '经济商业':'business|finance|wealth|markets?|corporate|economy|economic|companies|trade',
 '自然环境':'climate|environment|nature|species|walking|natural|environmental|ocean|forest|wildlife',
 '人文文化':'culture|language|activist|literature|arts?|history',
 '社会议题':'community|politics|policies|justice|rights|society|political'
}
const lengthLabels=['250 词以内','251–450 词','451–600 词','601–1000 词','1000 词以上']
const traits=new WeakMap()
function assess(x){
 if(!traits.has(x.p)){
 const d=difficulty(x),body=x.p.map(p=>p[0]).join(' ')
 const tests=Object.entries(themes).map(([k,v])=>{
 let hits=s=>(s.match(new RegExp('\\b('+v+')\\b','gi'))||[]).length
 return [k,hits(x.t)*12+Math.min(10,hits(body))]
 }).sort((a,b)=>b[1]-a[1])
 const subject=x.kind==="abstract"||x.kind==="feature"&&!["国际","数据评论"].includes(x.c)?x.c:/climate/i.test(x.t)?'自然环境':tests[0][1]?tests[0][0]:x.c
 const logic=(body.match(/\b(?:yet|but|however|therefore|because|although|despite|whereas|while|instead|for example|in contrast|as a result|even though|rather than|thus)\b/gi)||[]).length
 const unique=new Set(x.p.map(p=>p[0].trim().toLowerCase())).size/x.p.length
 const quality=Math.min(10,logic*300/Math.max(d.total,100))+Math.min(5,d.n/2)+Math.min(6,x.w.length)-25*(1-unique)-(d.mean>38?6:0)
 traits.set(x.p,{subject,d,logic,unique,quality,band:String([250,450,600,1000].filter(n=>d.total>n).length)})
 }
 const t=traits.get(x.p),s=summary(x),n=s.n||1
 const progress=(db.read[x.i]?.done.length||0)/x.p.length
 const personal=100*(s.yes-2*s.no)/n
 return {...x,...t,s,progress,fit:t.quality+personal-30*progress-Math.abs(t.d.rank-3)*2}
}
function choose(items){
 let date=new Date(),day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
 const pool=items.filter(x=>x.kind==="feature"&&x.d.total>=50&&x.unique>=.7&&!/^(live updates|breaking news|watch live)\b/i.test(x.t))
 const picks=[]
 for(let slot of [0,1,2]){
 const score=x=>{
 let {total,rank}=x.d
 let pace=[-Math.min(50,Math.abs(total-350)/12)-rank*3,-Math.min(30,Math.abs(total-510)/21)+Math.min(x.logic,9),/医学|科技|心理|自然/.test(x.subject)?9:0][slot]
 let rotate=10*Math.sin(day*1.8+x.i*2.4+slot)
 return x.fit+pace+rotate-(slot===2&&x.d.total<550?10:0)-(picks.some(y=>y.m===x.m)?9:0)-(picks.some(y=>y.subject===x.subject)?15:0)-(x.progress===1?160:0)
 }
 if(pool.length){pool.sort((a,b)=>score(b)-score(a));picks.push(pool.shift())}
 }
 return picks
}
function home(){
 const items=[...daily.articles.map((x,i)=>({...x,i:-1-i})),...all().map((x,i)=>({...x,i}))].map(assess)
 const picks=choose(items)
 const batch=daily.articles.filter(x=>x.kind==="feature").at(-1)?.added
 const latest=items.filter(x=>db.read[x.i]&&x.progress<1).sort((a,b)=>db.read[b.i].time-db.read[a.i].time)[0]
 const options=(arr,v)=>arr.map(([k,l])=>`<option value="${E(k)}" ${k===v?'selected':''}>${E(l)}</option>`).join('')
 const select=(label,key,arr,v)=>`<select aria-label="${label}" onchange="${key}=this.value;list()">${options(arr,v)}</select>`
 const today=new Date()
 $('header .dateline').innerHTML=`<time>${today.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</time><span>${today.toLocaleDateString('zh-CN',{weekday:'long'})}　/　外刊精读</span>`
 const stories=[1,0,2].filter(i=>picks[i]).map((i,j)=>{
  const x=picks[i]
  const label=['泛读','今日精读','拓展'][i]
  return `<button class="pick" onclick="read(${x.i})">${cover(x,j===0?'lead':'side')}<div class=story>
   <div class=kicker><strong>${label}</strong><span>${E(x.subject)}</span></div>
   <h3 lang=en>${E(x.t)}</h3>${x.z?`<div class=sub>${E(x.z)}</div>`:''}
   <div class=credit><cite>${E(x.m)}</cite> · ${E(x.date.slice(0,4))}</div>
   <small>${ranks[x.d.rank]}　${x.d.total} 词　${x.s.yes+x.s.no?'已知 '+x.s.rate:'约 '+Math.ceil(x.d.total/120)+' 分钟'}</small></div></button>`
 }).join('')
 main.innerHTML=`<h1 class=issue>今日三篇</h1>${readingDesk(items,latest,picks)}<div class=edition>${stories}</div>
 <div class="flex spread shelfHead"><h2>文章目录</h2>${batch?`<button class="soft" id="fresh" onclick="fresh=!fresh;sectionKey='reading';topic=spanKey=level=query='';home()"></button>`:""}</div>
 <div class=sections id=sections></div><div class="browse"><input type=search placeholder="搜索标题、刊物或主题" value="${E(query)}" oninput="query=this.value.toLowerCase().trim();window.list()">
 ${select('按题材筛选','topic',[['','全部题材'],...[...new Set(items.filter(x=>sectionKey==="all"||(sectionKey==="reading"?x.kind==="feature":sectionKey==="abstract"?x.kind==="abstract":!x.kind)).map(x=>x.subject))].map(t=>[t,t])],topic)}
 ${select('按词数筛选','spanKey',[['','全部词数'],...lengthLabels.map((t,i)=>[String(i),t])],spanKey)}
 ${select('按难度筛选','level',[['','全部难度'],...ranks.map((t,i)=>[String(i),t])],level)}
 ${select('排序','order',[['fit','推荐排序'],['new','最新优先'],['short','篇幅由短到长']],order)}</div><div id=list></div>`
 list()
}
function shelf(items){
 const features=items.filter(x=>x.kind==="feature"),date=features[0]?.added
 const tabs=[['reading','外刊全文'],['abstract','研究摘要'],['rest','经典与导入'],['all','全部']]
 const belongs=(x,k)=>k==='all'||(k==='reading'?x.kind==='feature':k==='abstract'?x.kind==='abstract':!x.kind)
 $('#sections').innerHTML=tabs.map(([k,label])=>`<button aria-pressed="${sectionKey===k}" onclick="sectionKey='${k}';fresh=false;topic=spanKey=level=query='';home()">${label} <span class=cnt>${items.filter(x=>belongs(x,k)).length}</span></button>`).join('')
 if($("#fresh")) $("#fresh").textContent=fresh?"查看全部":"近期新增 · "+features.filter(x=>x.added===date).length
 let rows=items.map(assess).filter(x=>belongs(x,sectionKey)&&(!fresh||x.added===date)&&(!topic||x.subject===topic)&&(!spanKey||spanKey===x.band)&&(!level||+level===x.d.rank)&&(x.m+x.t+x.z+x.c+x.subject+x.by+x.date).toLowerCase().includes(query))
 if(order==='fit')rows.sort((a,b)=>b.fit-a.fit)
 if(order==='short')rows.sort((a,b)=>a.d.total-b.d.total)
 if(order==='new')rows.sort((a,b)=>((b.i>=3)-(a.i>=3))||(a.i>=3?b.i-a.i:(b.added||b.date).localeCompare(a.added||a.date)||a.i-b.i))
 const filtered=fresh||topic||spanKey||level||query
 $('#list').innerHTML=`${filtered?`<div class="flex spread" style="margin-bottom:8px"><small>共 ${rows.length} 篇</small><button onclick="fresh=false;topic=spanKey=level=query='';home()">重置</button></div>`:''}<div class="list library">${rows.map(x=>`<button class=row onclick="read(${x.i})">${cover(x,"mini")}<div><h3>${E(x.t)}</h3>${x.kind==="feature"?`<div class="featureZh">${E(x.z)}</div>`:""}<small>${E(x.subject)} · ${E(x.m)}　${E(x.date)} · ${ranks[x.d.rank]} · ${x.d.total} 词${x.s.yes+x.s.no?' · 已知 '+x.s.rate:''}</small></div><span>${x.progress?Math.round(x.progress*100)+'%':db.read[x.i]?'继续':''}</span></button>`).join('')||'<footer>未找到匹配文章</footer>'}</div>`
}
