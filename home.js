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
 main.innerHTML=`${readingDesk(items,latest,picks)}<div class="flex spread issue"><div><em>FOLIO　 /　 DAILY EDITION</em><h1>今日三篇</h1></div><div class="flex"><small>${new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})}</small><button class="soft" onclick="modal('选文依据',document.querySelector('#rules').innerHTML)">选文依据</button></div></div>
 <template id="rules"><p>每天按本机日期从外刊全文中选出泛读、精读、拓展各一篇。优先短篇、含逻辑衔接的文章与不同题材，降低已读文章的优先级。少于 50 词、重复段落过多或快讯标题的文章只留在书架。</p><br><p>标记「认识」会增加相同词在推荐中的权重，「不熟」会降低权重。覆盖率按已认识词的出现次数占全文词次计算。未标记时只参考文本、阅读进度和每日轮换。题材和难度为自动估计。</p></template>
 <div class="edition">${picks.map((x,j)=>`<button class="pick" onclick="read(${x.i})">${j===0?art(x.i>=0&&x.i<3?x.i:2):''}<div class="story">
 <div class="kicker">0${j+1}　${['今日泛读','今日精读','今日拓展'][j]}　 /　${E(x.subject)} · ${E(x.m)}</div>
 <h3 lang=en>${E(x.t)}</h3>${x.z?`<div class="sub">${E(x.z)}</div>`:''}
 <small>${badge(x)} · ${E(x.date.slice(0,4))}　·　${x.s.yes+x.s.no?'已知 '+x.s.rate:('约 '+Math.ceil(x.d.total/120)+' 分钟')}　→</small></div></button>`).join('')}</div>
 <div class="flex spread rail"><small>在文章中标记「认识」或「不熟」，推荐会随之调整</small><button onclick="go(1)">外刊目录 · ${Object.keys(daily.feeds).length} 个动态栏目 ↗</button></div>
 <div class="flex spread"><h2>精读书架</h2>${batch?`<button class="soft" id="fresh" onclick="fresh=!fresh;sectionKey='reading';topic=spanKey=level=query='';home()"></button>`:""}<small>最近同步　${stamp(updates.at(-1))} 北京时间　·　<button onclick="location.reload()">刷新</button></small></div>
 <div class=sections id=sections></div><div class="browse"><input type=search placeholder="搜索文章、刊物或栏目" value="${E(query)}" oninput="query=this.value.toLowerCase().trim();window.list()">
 ${select('按题材筛选','topic',[['','全部题材'],...[...new Set(items.filter(x=>sectionKey==="all"||(sectionKey==="reading"?x.kind==="feature":sectionKey==="abstract"?x.kind==="abstract":!x.kind)).map(x=>x.subject))].map(t=>[t,t])],topic)}
 ${select('按词数筛选','spanKey',[['','全部词数'],...lengthLabels.map((t,i)=>[String(i),t])],spanKey)}
 ${select('按难度筛选','level',[['','全部难度'],...ranks.map((t,i)=>[String(i),t])],level)}
 ${select('排序','order',[['fit','适合我'],['new','最新优先'],['short','从短到长']],order)}</div><div id=list></div>`
 list()
}
function shelf(items){
 const features=items.filter(x=>x.kind==="feature"),date=features[0]?.added
 const tabs=[['reading','外刊全文'],['abstract','研究摘要'],['rest','其他精读与导入'],['all','全部']]
 const belongs=(x,k)=>k==='all'||(k==='reading'?x.kind==='feature':k==='abstract'?x.kind==='abstract':!x.kind)
 $('#sections').innerHTML=tabs.map(([k,label])=>`<button aria-pressed="${sectionKey===k}" onclick="sectionKey='${k}';fresh=false;topic=spanKey=level=query='';home()">${label} · ${items.filter(x=>belongs(x,k)).length}</button>`).join('')
 if($("#fresh")) $("#fresh").textContent=fresh?"显示全部精读":"最近收录 · "+date+" · "+features.filter(x=>x.added===date).length+" 篇"
 let rows=items.map(assess).filter(x=>belongs(x,sectionKey)&&(!fresh||x.added===date)&&(!topic||x.subject===topic)&&(!spanKey||spanKey===x.band)&&(!level||+level===x.d.rank)&&(x.m+x.t+x.z+x.c+x.subject+x.by+x.date).toLowerCase().includes(query))
 if(order==='fit')rows.sort((a,b)=>b.fit-a.fit)
 if(order==='short')rows.sort((a,b)=>a.d.total-b.d.total)
 if(order==='new')rows.sort((a,b)=>((b.i>=3)-(a.i>=3))||(a.i>=3?b.i-a.i:(b.added||b.date).localeCompare(a.added||a.date)||a.i-b.i))
 $('#list').innerHTML=`<div class="flex spread"><small>${rows.length} / ${items.filter(x=>belongs(x,sectionKey)).length} 篇</small>${fresh||topic||spanKey||level||query?'<button onclick="fresh=false;topic=spanKey=level=query=\'\';home()">清除筛选</button>':''}</div><div class="list library">${rows.map(x=>`<button class=row onclick="read(${x.i})"><span class=tag>${E(x.subject)}</span><div><h3>${E(x.t)}</h3>${x.kind==="feature"?`<div class="featureZh">${E(x.z)}</div>`:""}<small>${x.kind==="abstract"?"研究摘要 · ":""}${E(x.m)}　${E(x.date)} · ${badge(x)} · ${coverage(x)}${x.s.no?' · 不熟 '+x.s.no+' 词次':''}${x.daily?' · 机译':''}</small></div><span>${x.progress?Math.round(x.progress*100)+'%':db.read[x.i]?'继续':'未读'}　→</span></button>`).join('')||'<footer>没有符合条件的文章，请放宽筛选。</footer>'}</div><footer>Folio　 /　阅读记录仅存于当前浏览器</footer>`
}



