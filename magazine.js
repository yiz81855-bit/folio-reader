let activeIssue=-1,openToken=0,catalogPage=0
const loading=new Map(),issues=daily.issues
const cnDate=(d=Date.now())=>new Date(+d+28800000).toISOString().slice(0,10)
seed.forEach((x,i)=>{x.uid='classic-'+i;x.forms=daily.seedForms[i]})
for(const x of db.imports)x.uid??=crypto.randomUUID()
db.prefs??={topics:[],levels:[],pubs:[]}
const issueNow=()=>issues.at(activeIssue)
async function hydrate(n){
 const x=get(n)
 if(!x)return false
 if(Array.isArray(x.p))return true
 if(!loading.has(n))loading.set(n,articlePacket(x.file).then(pack=>{
 if(!Array.isArray(pack.p)||pack.p.length!==x.p.length)throw Error()
 Object.assign(x,{p:pack.p,forms:pack.forms})
 syntax[n]=pack.syntax;briefs[x.url]=pack.brief
 return true
 }).catch(()=>{notify('文章加载失败，请检查网络后重试');return false}).finally(()=>loading.delete(n)))
 return loading.get(n)
}
function masthead(){
 const x=issueNow(),num=issues.indexOf(x)+1
 $('header .dateline').innerHTML=`<time>${new Date(x.date+'T12:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})}</time><span>Vol. ${+x.date.slice(0,4)-Number(issues[0].date.slice(0,4))+1}　No. ${String(num).padStart(3,'0')}</span>`
}
function issuePicks(items){
 const weight=x=>(db.prefs.topics.includes(x.subject)?4:0)+(db.prefs.levels.includes(String(x.d.rank))?2:0)
 return issueNow().ids.map(uid=>items.find(x=>x.uid===uid)).filter(Boolean).sort((a,b)=>weight(b)-weight(a))
}
function magazine(picks){
 const x=issueNow()
 const story=(v,i)=>`<button class="pick ${i===0?'firstStory':i<3?'secondStory':'smallStory'}" onclick="read(${v.i})">
 ${i<3?cover(v,'plate'):''}<div class=story>
 <div class=kicker>${E(v.subject)}　·　<cite>${E(v.m)}</cite></div>
 <h3 lang=en>${E(v.t)}</h3><div class=sub>${E(v.z)}</div>
 <small>${v.d.total} 词　·　${ranks[v.d.rank]}　·　约 ${Math.max(1,Math.ceil(v.d.total/120))} 分钟</small></div></button>`
 return `<h1 class=issue>${x.date} · ${E(x.label)}</h1><section class=spreadBook>
 <div class=folioLine><em>${E(x.label)}</em><time>${x.date!==cnDate()?'存档 · ':''}${stamp(x.created)} 北京时间</time><button onclick="archive()">往期杂志 ↗</button></div>
 <div class=coverStory>${story(picks[0],0)}</div>
 <div class=editionNav><button onclick="document.querySelector('.shelfHead').scrollIntoView()">文章目录 ↓</button>
 <button onclick="openEditionFilter('exam')">400–450 词精读</button><button onclick="openEditionFilter('sources')">新增外刊 →</button></div>
 <div class=companions>${picks.slice(1,3).map((v,i)=>story(v,i+1)).join('')}</div>
 <div class=storyIndex>${picks.slice(3).map((v,i)=>story(v,i+3)).join('')}</div></section>`
}
function archive(){
 modal('往期杂志',`<div class=filtersBox><input type=month id=month aria-label="月份"><input type=date id=day aria-label="日期"><input type=number min=1 id=number placeholder="期号"></div><div id=issues></div>`)
 function show(){
 $('#issues').innerHTML=issues.map((v,i)=>($('#month').value&&!v.date.startsWith($('#month').value)||$('#day').value&&v.date!==$('#day').value||$('#number').value&&i+1!==+$('#number').value)?'':`<button class=issueRow onclick="dlg.close();activeIssue=${i};draw();scrollTo(0,0)">No. ${i+1}　${v.date}　${E(v.label)}<br>${E(daily.articles.find(y=>y.uid===v.ids[0]).t)}</button>`).reverse().join('')||'没有符合条件的期刊'
 }
 dlg.oninput=()=>{if($("#issues"))show()};dlg.addEventListener('close',()=>dlg.oninput=null,{once:true});show()
}
function settings(){
 const boxes=(k,values)=>values.map(([v,label])=>`<label><input type=checkbox name=${k} value="${E(v)}" ${db.prefs[k].includes(v)?'checked':''}> ${E(label)}</label>`).join('')
 const areas=[...new Set(daily.articles.filter(x=>x.kind==='feature').map((x,i)=>x.meta?.subject||assess(x).subject))]
 modal('设置',`<div class=preferences><h3>优先阅读</h3><div>${boxes('topics',areas.map(x=>[x,x]))}</div><h3>难度</h3><div>${boxes('levels',ranks.map((t,i)=>[String(i),t]))}</div>
 <h3>词汇重逢</h3><div><label><input id=showMarks type=checkbox ${db.hideSeen?'':'checked'}> 显示重逢标记</label><label><input type=checkbox id=masterMarks ${db.showMaster?'checked':''}> 标记已掌握</label></div>
 <h3>文章与学习数据</h3><div><button onclick="dlg.close();upload()">导入文章</button><button onclick="backup()">导出备份</button><button onclick="document.getElementById('restoreFile').click()">恢复备份</button><input hidden type=file id=restoreFile accept=".json"></div><p id=restoreStatus></p><button class=primary id=applySettings>保存设置</button></div>`)
 $('#restoreFile').onchange=restoreBackup
 $('#applySettings').onclick=()=>{
 for(const k of ['topics','levels'])db.prefs[k]=Array.from(dlg.querySelectorAll('input[name='+k+']:checked'),c=>c.value)
 db.hideSeen=!$('#showMarks').checked;db.showMaster=$('#masterMarks').checked
 save();dlg.close()
 if($('.reader'))bindReading();else if(page===0&&$('.spreadBook'))home()
 }
}
function backup(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,db})],{type:'application/json'}))
 link.download='options-'+cnDate()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
async function restoreBackup(e){
 if(!e.target.files.length)return
 try{
 const pack=JSON.parse(await e.target.files[0].text(),(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error();return v})
 const x=pack.db
 if(pack.version!==1||!Array.isArray(x.imports)||!x.imports.every(t=>Array.isArray(t.p)&&t.p.length&&t.p.every(y=>Array.isArray(y)&&typeof y[0]==='string')&&Array.isArray(t.w)&&t.w.every(y=>y[0]))||!x.read||!Array.isArray(x.words)||!x.words.every(w=>Number.isInteger(w.id)&&typeof w.w==='string'&&w.w)||!Object.keys(x.read).every(k=>Number.isInteger(+k)&&Array.isArray(x.read[k].done)))throw Error()
 const validId=v=>Number.isInteger(v)&&v>=-daily.articles.length&&v<seed.length+x.imports.length
 if(x.words.some(w=>!validId(w.id)||!Number.isFinite(w.due)||!Number.isInteger(w.level))||x.imports.some(y=>y.url||y.meta||y.file||y.daily)||x.clips?.some(c=>!validId(c.id)||!Number.isInteger(c.n))||Object.keys(x.read).some(k=>!validId(+k))||x.width&&!['compact','wide','fluid'].includes(x.width)||x.size&&!Number.isFinite(+x.size)||x.leading&&!Number.isFinite(+x.leading))throw Error()
 if(x.prefs&&['levels','topics','pubs'].some(k=>!Array.isArray(x.prefs[k]))||x.words.some(w=>Object.values(w.visits||{}).some(v=>!validId(v.id)||!Number.isInteger(v.i)))||x.read&&Object.values(x.read).some(v=>!Array.isArray(v.notes)||v.notes.some(n=>!Array.isArray(n)||!n[0])))throw Error()
 if(!confirm('将用所选备份替换本机学习数据。确定恢复？'))return
 localStorage.setItem(key,JSON.stringify(x));location.reload()
 }catch{$('#restoreStatus').textContent='备份格式无效或空间不足，未恢复。'}
}
const cat={track:'',collection:'',area:'',rank:'',length:'',since:'',type:'',favorites:''}
function thisWeek(x){
 const now=cnDate(),day=(new Date(now).getUTCDay()+6)%7
 const date=db.shortReads?.[x.uid]?.date
 return date>=cnDate(Date.parse(now)-day*86400000)&&date<=now
}
function pubIndex(match){
 const rows=[],seen=new Set(),names=new Set(),areas=new Set()
 function add(m,tag,t,url,d,type,i=null,stats=null){
 const selection=cat.collection==='exam'&&i!=null?get(i).selection:null
 if(cat.track&&selection?.track!==cat.track)return
 if(selection)stats=selection.stats
 names.add(m);areas.add(tag)
 const key=t.toLowerCase().replace(/[^a-z0-9]/g,'')
 if(seen.has(url)||seen.has(key)||d>cnDate()&&/^\d{4}-/.test(d))return
 seen.add(url);seen.add(key)
 if(filter&&m!==filter||cat.area&&tag!==cat.area||cat.type&&type!==cat.type||cat.favorites&&!db.prefs.pubs.includes(m)||cat.rank&&String(stats?.d.rank)!==cat.rank||cat.length&&stats?.band!==cat.length||cat.since&&(!/^\d{4}-/.test(d)||d<cnDate(Date.now()-Number(cat.since)*86400000))||!match([m,tag,t,d,i!=null?get(i).z:''].join(' ')))return
 if(cat.collection==='exam'&&!(type==='全文精读'&&stats.d.total>=400&&stats.d.total<=450))return
 if(cat.collection==='sources'&&!newTitles.includes(m))return
 rows.push({m,tag,t,url,d,type,i,stats,selection})
 }
 daily.articles.forEach((x,j)=>{let stats=x.meta||assess({...x,i:-1-j});add(x.m,x.kind==='abstract'?'研究论文':stats.subject,x.t,x.url,x.date,x.kind==='abstract'?'研究摘要':'全文精读',-1-j,stats)})
 for(let [m,z,u,arr] of pubs)for(let [tag,t,url,d=''] of arr)add(m,tag,t,url,d.replace(' · ','-'),'原文链接')
 for(const [m,v] of Object.entries(daily.catalog))for(let [tag,t,url,d] of v.rows||[])add(m,tag,t,url,d,'原文链接')
 const dated=d=>/^\d{4}-\d{2}/.test(d)?d:''
 rows.sort((x,y)=>Number(y.selection?.track==='精读优先')-Number(x.selection?.track==='精读优先')||Number(x.tag==='研究期刊')-Number(y.tag==='研究期刊')||dated(y.d).localeCompare(dated(x.d))||Number(y.i!=null)-Number(x.i!=null))
 const sel=(k,label,values)=>`<select aria-label="${label}" onchange="catalogPage=0;${k==='pub'?'filter':'cat.'+k}=this.value;list()"><option value="">${label}</option>${values.map(x=>{const [v,l]=Array.isArray(x)?x:[x,x];return `<option value="${E(v)}" ${(k==='pub'?filter:cat[k])===v?'selected':''}>${E(l)}</option>`}).join('')}</select>`
 const fav=db.prefs.pubs.includes(filter)
 const stampDate=daily.catalog[filter]?.date||daily.feeds[filter]?.date
 const pub=pubs.find(x=>x[0]===filter)
 const pages=Math.ceil(rows.length/20)
 catalogPage=Math.max(0,Math.min(catalogPage,pages-1))
 const shortcut=(k,label)=>`<button aria-pressed="${cat.collection===k}" onclick="openEditionFilter('${k}')">${label}</button>`
 return `<div class=collections>${shortcut('','全部')}${shortcut('exam','400–450 词精读')}${shortcut('sources','新增外刊')}<button onclick="publicationMenu()">按刊选读 ↓</button></div>
 <div class=editionNote>${cat.collection==='exam'?`<b>本周已答 ${daily.articles.filter(x=>x.selection&&thisWeek(x)).length} / 10 篇</b>　每周一按北京时间重新计数，重复答题只计一次。<br>优先练习需要辨析论证与证据的文章。<button class=whyLevel onclick="showReference()">如何选篇？</button>`:'外链仅收录标题与出处，需联网，部分原刊可能限制访问。词数和难度仅适用于站内文章。'}</div>
 <div class=filtersBox>${sel('pub','全部刊物',[...names].sort())}${sel('area','全部领域',[...areas].sort())}${sel('type','阅读方式',cat.collection==='exam'?[['全文精读','站内精读']]:['全文精读','研究摘要','原文链接'])}${cat.collection==='exam'?sel('track','全部训练',['精读优先','泛读热身']):sel('rank','站内难度',ranks.map((x,i)=>[String(i),x]))}${sel('length','站内篇幅',lengthLabels.map((x,i)=>[String(i),x]))}${sel('since','发布时间',[['7','近一周'],['30','近一月'],['365','近一年']])}${sel('favorites','所有收藏状态',[['yes','收藏的刊物']])}<button onclick="filter=query='';for(let k in cat)cat[k]='';catalogPage=0;libraryPage()">重置</button></div>
 <div class=journalBar><h2>${E(filter||(cat.collection==='exam'?'精读选篇':'近期文章'))} <i>${rows.length}</i></h2><div class=journalActions>${filter?`<button onclick="togglePub()">${fav?'取消收藏':'收藏本刊'}</button>${pub?link(pub[2],'刊物主页'):''}${stampDate?'<small>'+(daily.catalog[filter]?.ok===false?'缓存于 ':'更新于 ')+stamp(stampDate)+'</small>':''}`:''}</div></div>
 ${rows.slice(catalogPage*20,catalogPage*20+20).map(x=>{const open=x.i==null?`a target=_blank rel="noopener noreferrer" href="${E(x.url)}"`:`button onclick="read(${x.i},null,${!!x.selection})"`
 return `<${open} class=pubEntry><div><div class=journalMeta><cite>${E(x.m)}</cite> ${E(x.tag)}　${E(x.d)}　${x.selection?(x.selection.end-x.selection.start===get(x.i).p.length?'完整短文':'原文节选'):x.type}${x.selection&&thisWeek(get(x.i))?' · 本周已答':''}${x.m==='Science News'?' · 可能限制访问':''} ${x.stats?' · '+(x.selection?.track||ranks[x.stats.d.rank])+' · '+x.stats.d.total+' 词':''}</div><h3 lang=en>${E(x.t)}</h3></div><span>${x.i==null?'↗':'→'}</span></${x.i==null?'a':'button'}>`}).join('')||'<p>暂无匹配文章。请重置筛选，或清除搜索词后重试。</p>'}
 ${pages>1?`<div class=journalBar><button onclick="flipCat(-1)" ${!catalogPage?'disabled':''}>上一页</button>${catalogPage+1} / ${pages}<button onclick="flipCat(1)" ${catalogPage===pages-1?'disabled':''}>下一页</button></div>`:''}`
}
function togglePub(){let v=db.prefs.pubs;db.prefs.pubs=v.includes(filter)?v.filter(x=>x!==filter):v.concat(filter);save();list()}
function flipCat(d){catalogPage+=d;list();$('.filtersBox').scrollIntoView()}

// Only public article packets go here. Personal events use compact source references in the existing backup.
let packetStore
function storeReady(){
 if(!packetStore)packetStore=new Promise(resolve=>{
 const req=indexedDB.open('options-public-text',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('packets')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=req.onblocked=()=>resolve(null)
 })
 return packetStore
}
async function articlePacket(file){
 let conn
 try{
 conn=await storeReady()
 if(conn){
 const cached=await new Promise((ok,fail)=>{
 const req=conn.transaction('packets').objectStore('packets').get(file)
 req.onsuccess=()=>ok(req.result);req.onerror=fail
 })
 if(cached?.p&&cached?.syntax)return cached
 }
 }catch{}
 const res=await fetch(file)
 if(!res.ok)throw Error()
 const body=await res.json()
 try{conn?.transaction('packets','readwrite').objectStore('packets').put(body,file)}catch{}
 return body
}

const newTitles=['MIT News','Science News','Carbon Brief','The Public Domain Review']
function openEditionFilter(collection,m=''){
 for(const key in cat)cat[key]=''
 if(page!==1)go(1)
 cat.collection=collection
 filter=m
 query=''
 catalogPage=0
 libraryPage()
 scrollTo(0,0)
}
function publicationMenu(){
 const names=[...new Set([...daily.articles.map(v=>v.m),...pubs.filter(p=>p[3].length).map(p=>p[0]),...Object.keys(daily.catalog).filter(m=>daily.catalog[m].rows?.length)])]
 const group=(label,arr)=>arr.length?`<h3>${label}</h3><div class=pubGrid>${arr.map(m=>`<button data-publication="${E(m)}">${E(m)}</button>`).join('')}</div>`:''
 modal('按刊选读',`<div class=pubPicker>${group('收藏',names.filter(m=>db.prefs.pubs.includes(m)))}${group('新增',newTitles.filter(m=>names.includes(m)))}${group('全部刊物',names.sort())}</div>`)
 $('.pubPicker').onclick=e=>{
  const item=e.target.closest('[data-publication]')
  if(item){dlg.close();openEditionFilter('',item.dataset.publication)}
 }
}
function chapterMenu(){
 modal('段落目录',`<div class=chapterList>${a.p.map(([en,zh],i)=>{
  const text=(db.mode===2&&zh?zh:en).trim()
  return `<button data-para="${i}"><b>${record.done.includes(i)?'✓ ':''}${i+1}</b><span>${E(text.slice(0,84))}${text.length>84?'…':''}</span></button>`
 }).join('')}</div>`)
 $('.chapterList').onclick=e=>{
  const item=e.target.closest('[data-para]')
  if(!item)return
  dlg.close()
  const node=$('#p'+item.dataset.para)
  node.tabIndex=-1
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'start'})
 }
}

// Keep paragraph IDs tied to the source for dictionary lookups and saved words.
function renderSelection(){
 fade=null
 selected=''
 hideParaMenu()
 const {start,end,stats,q,choices}=a.selection
 const license=a.m==='Global Voices'?'3.0':'4.0'
 const full=end-start===a.p.length
 main.innerHTML=`<article class="reader wide extract" data-font="${E(db.typeface||'book')}" style="--size:${db.size||21}px;--leading:${db.leading||1.82}">
 <span class=issue aria-hidden=true></span>
 <div class="flex spread"><button onclick="stopAudio();draw();scrollTo(0,0)">← 精读选篇</button><small>${full?'完整短文':'连续节选'} · ${stats.d.total} 词 · ${E(a.selection.track)}</small></div>
 <div class=articleIntro><h1 lang=en>${E(a.t)}</h1></div>
 <div class=byline>${E(a.by)} · ${E(a.m)} · ${E(a.date)}<br>${link(a.url,'原刊')}　${link('https://creativecommons.org/licenses/by/'+license+'/','CC BY '+license)}</div>
 <details class=readingGuide><summary>阅读提示 · 句均 ${stats.d.mean} 词</summary><p>${E(a.selection.guide)}</p>
 <small>30 词以上（含）长句 ${stats.d.complex} 句 · 7 字母及以上词占 ${stats.d.share}%</small> <button class=whyLevel onclick="showReference()">查看参照</button></details>
 <div class=tools><button onclick="document.querySelector('.quickCheck').scrollIntoView()">自测 ↓</button>
 <button onclick="document.querySelector('.extract').classList.toggle('showZH');this.setAttribute('aria-pressed',String(document.querySelector('.extract').classList.contains('showZH')))" aria-pressed=false>对照译文</button>
 <button class=right onclick="read(${id})">站内全文 →</button></div>
 ${a.p.slice(start,end).map(([en,zh],j)=>`<section class=block id=p${start+j}><p class=en lang=en>${studyMarkup(en)}</p><p class=zh>${E(zh)}</p></section>`).join('')}
 <section class=quickCheck><small>自编练习 · 1 题</small><h3 lang=en>${E(q)}</h3>
 ${choices.map((v,i)=>`<button class=choice lang=en onclick="checkSelectionAnswer(${i})">${'ABC'[i]}. ${E(v)}</button>`).join('')}
 <div role=status id=shortResult></div></section>
 <footer>保留英文原句，省略图表与注释。中文译文含机器翻译，非原刊译文。</footer></article>`
 bindReading()
 applyTheme()
}
function checkSelectionAnswer(i){
 const {answer,why,start,evidence}=a.selection
 db.shortReads??={}
 db.shortReads[a.uid]={choice:i,date:cnDate()}
 save()
 document.querySelectorAll('.quickCheck .choice').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)))
 $('#shortResult').innerHTML=`<p>${answer===i?'回答正确':'正确答案为 '+'ABC'[answer]}。 ${E(why)}</p><button onclick="document.querySelector('#p${start+evidence-1}').scrollIntoView({block:'center'})">回看第 ${evidence} 段 ↑</button>`
}
function showReference(){
 modal('如何选篇？',`<section class="levelReference">
 <p><b>精读优先</b>　适合拆解长句、辨别立场或跨段推理。短句较多的文章，如果需要审视论据与结论的关系，也会入选。</p>
 <p><b>泛读热身</b>　以事实定位、过程说明或数据整理为主。专有名词较多也可能拉高词长。</p>
 <h3>英语一 Part A · 12 篇样本</h3>
 <p>2023–2025 年公开转录正文，不含题干与选项。各指标取 12 篇的中位数。</p>
 <dl><dt>篇幅</dt><dd>421 词</dd><dt>平均句长</dt><dd>22.6 词</dd><dt>至少 30 词的句子</dt><dd>4.5 句 / 篇</dd><dt>至少 7 个字母的词</dt><dd>28.8%</dd></dl>
 <p>只计英文单词，连字符词计一词，数字不计。自动分句可能受标题、缩写影响。句长和词长只能提示阅读负担，不能直接衡量从句难度或生词量。</p>
 <p>分组由编辑判断，未经考试标定。每篇一道自编题只用于检查理解。</p>
 公开转录 · ${[2023,2024,2025].map(y=>link('https://study.aseeker.bio/english/paper/'+y+'_english1/',String(y))).join('　')}</section>`)
}
