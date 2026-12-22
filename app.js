
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),E=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),key='folio-v1'
let db={imports:[],words:[],read:{},mode:1},page=0,filter='',query='',a,id,queue=[],timer,rate=1,playing=false
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{$('#warn').textContent='无法访问本机记录'}
function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{$('#warn').textContent='浏览器空间不足或禁用存储，当前更改未保存。';return false}}
const sources=[['BBC Technology', '英国广播公司 · 科技', 'https://www.bbc.co.uk/news/technology'],['NPR Health', '美国公共广播 · 健康', 'https://www.npr.org/sections/health-shots/'],['Scientific American', '科学美国人', 'https://www.scientificamerican.com/'],['Guardian Education', '卫报 · 教育', 'https://www.theguardian.com/education'],['Guardian Business', '卫报 · 商业', 'https://www.theguardian.com/business'],['Global Voices','全球之声','https://globalvoices.org/'],['ScienceDaily','每日科学','https://www.sciencedaily.com/'],['NASA','美国航天局','https://www.nasa.gov/']]
const stamp=d=>new Date(d).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
for(let [m,z,u] of sources)if(daily.feeds[m])pubs.push([m,z,u,daily.feeds[m].rows])
const updates=Object.values(daily.feeds).map(f=>f.date).sort()
const lex={'according to':'根据，按照','in order to':'为了，表示目的','in terms of':'就……而言','as well as':'以及','rather than':'而非','in addition to':'除了……之外','as a result':'因此，结果','at least':'至少','for instance':'例如','for example':'例如','in the face of':'面对……','has been':'现在完成时，常与过去分词或表语连用','more than':'超过','less than':'不到，少于','even though':'即使，尽管','in contrast':'相比之下','in fact':'事实上','at the same time':'与此同时','in recent years':'近年来','in response to':'回应，针对','access to':'获得或使用……的机会','despite':'尽管，后接名词或动名词','however':'然而，表示转折','although':'虽然，引导让步从句','including':'包括','among':'在……之中','throughout':'贯穿，遍及','grassroots':'基层的，草根的','industry pressure':'行业压力','redemocratization':'重新民主化','infrastructure':'基础设施','legislation':'立法，法律法规','government policies':'政府政策','community':'社区，群体','impact':'影响','regulation':'规章，监管','evidence':'证据','international':'国际的','environmental':'环境的'}
for(let x of daily.articles){
 const raw=x.p.map(p=>p[0]).join('\n')
 x.w=Object.entries(lex).flatMap(([k,v])=>{let hit=raw.match(new RegExp('\\b'+k+'\\b','i'));return hit?[[hit[0],v]]:[]})
}
const get=n=>n<0?daily.articles[-1-n]:all()[n]
const all=()=>[...seed,...db.imports],notify=s=>{$('#note').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#note').textContent='',2800)}
function art(i){
let rep=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
return `<svg preserveAspectRatio="xMidYMid slice" class="art" viewBox="0 0 400 205" aria-hidden="true"><defs><filter id="n${i}"><feTurbulence baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter></defs>${[
`<rect width="400" height="205" fill="#f6cfa5"/><circle cx="258" cy="78" r="47" fill="#e56339"/><path fill="#d6956c" d="M0 87L75 45 148 92 198 68 295 118 360 76 400 86V205H0"/><path fill="#769186" d="M0 66L128 124 175 103 229 136 400 92V205H0"/><path fill="#316462" d="M0 85Q105 160 242 157L400 110V205H0"/><path fill="#f7d4a4" d="M240 150Q290 154 212 163T294 205H169Q125 179 206 168T240 150"/><g fill="#143f3c">${rep(46,j=>`<path transform="translate(${j<23?j*7:400-(j-23)*5},211) scale(${(1-(j%23)/27)*(.7+.65*Math.sin(j*47)**2)})" d="M-21 0L-10-26H-18L-8-50H-14L-6-71H-10L0-110 10-71H6L14-50H8L18-26H10L21 0Z"/>`)}</g>`,
`<rect width="400" height="205" fill="#e9ae78"/><circle cx="77" cy="84" r="56" fill="#ffdc9e"/><path d="M0 183V140h28v-23h35v37h31V91h55v114H0" fill="#c57248"/><g transform="translate(130 24) skewY(-8)"><path d="M-36 75L150 5 340 75Z" fill="#944433" stroke="#ffe2b6" stroke-width="8"/><path fill="#3c4141" d="M-22 85H330V240H-22z"/>${rep(6,j=>`<g transform="translate(${j*53-13} 96)"><path fill="#fbcc91" d="M0 0h39v9h-5v7h-3l3 166H5L8 16H5V9H0z"/><path fill="#ca7855" d="M21 16h10l3 166H21z"/><path stroke="#995443" d="M5 10h30M13 20v140m6-140v140m6-140v140"/></g>`)}<path fill="#f7c18c" d="M-31 78H330V95H-31z"/></g>`,
`<rect width="400" height="205" fill="#a9cbce"/><circle cx="114" cy="62" r="38" fill="#ffefc6"/><path fill="#f3edd8" d="M0 106L83 96 160 106 240 91 400 109V205H0"/><path fill="#458895" d="M0 114H400V205H0z"/>${rep(22,j=>`<path stroke="#bce1d7" d="M${(j*89)%380} ${118+j*4}h${10+j*3}"/>`)}<path fill="#24555b" d="M400 54L344 81 301 82 235 124 283 133 254 146 197 161 220 186 139 205H400"/><path fill="#89a176" d="M400 43L289 79 231 123 305 100 400 88z"/><g stroke="#173c4b" fill="none" stroke-width="3">${rep(5,j=>`<path transform="translate(${142+j*23} ${39+j*j*3}) scale(${1-j*.12})" d="M-13 -3Q-6-5 0 2Q4-6 12-7"/>`)}</g><path fill="#143e44" d="M0 146L123 205H0Z"/>`
][i%3]}<rect width="100%" height="100%" filter="url(#n${i})" opacity=".19"/></svg>`
}
function go(n){sectionKey="reading";pauseClock();fresh=false;topic="";spanKey="";order="fit";level="";stopAudio();page=n;filter='';query='';scrollTo(0,0);draw()}
function draw(){if(focusMode)setFocus(false);
$('nav').innerHTML=['精读书架','外刊目录','生词本','阅读记录'].map((s,i)=>`<button class="${i===page?'on':''}" onclick="go(${i})">${s}</button>`).join('')
if(page===0){home();return}
main.innerHTML=`<div class="flex spread"><div><em>${['READING ROOM','PUBLICATIONS','VOCABULARY','HISTORY'][page]}</em><h1>${['精读书架','外刊目录','生词本','阅读记录'][page]}</h1></div>${page<2?`<div class="flex filters">${page===0?`<select aria-label="按难度筛选" onchange="level=this.value;list()"><option value="">全部难度</option>${ranks.map((t,i)=>`<option value="${i}" ${level===String(i)?"selected":""}>${t}</option>`).join("")}</select>`:""}<input type=search placeholder="搜索文章、刊物或栏目" oninput="query=this.value.toLowerCase().trim();window.list()"></div>`:''}</div>${page<2&&updates.length?`<small style="margin-top:12px">最近同步　${stamp(updates.at(-1))} 北京时间　·　${daily.articles.length} 篇双语外刊　·　<button onclick="location.reload()">刷新</button></small>`:""}${page===3?`<button class=soft onclick="reflectionList()">阅读笔记</button>　<button class=soft onclick="reviewShelf()">阅读练习记录 · 错题重练</button>　<button class=soft onclick="progressReport()">学习报告</button>`:""}<div id="list"></div>`
list()
}
function link(url,label){return `<a target="_blank" rel="noopener noreferrer" href="${E(url)}">${E(label)} ↗</a>`}
function list(){
let archives=['https://www.theatlantic.com/magazine/backissues/','https://archive.nationalgeographic.com/','https://www.economist.com/weeklyedition/archive'];let out=$('#list'),items=[...daily.articles.map((x,i)=>({...x,i:-1-i})).sort((a,b)=>b.date.localeCompare(a.date)),...all().map((x,i)=>({...x,i}))],match=x=>x.toLowerCase().includes(query),tabs=arr=>`<div class=tabs>${['',...new Set(arr)].map((s,i)=>`<button class="${filter===s?'on':''}" onclick="filter=this.dataset.f;list()" data-f="${E(s)}">${E(s||'全部')}</button>`).join('')}</div>`,none='<footer>暂无内容</footer>'
if(page===0){shelf(items);return}
if(page===1){
out.innerHTML=`<div class=grid>${pubs.map(([m,z,u],i)=>`<button class=card onclick="filter=filter===pubs[${i}][0]?'':pubs[${i}][0];list()" style="${filter===m?'outline:2px solid #174f47':''}"><div class="flex pad"><div class="badge b${i}">${m[0]}</div><div><h3>${m}</h3>${z}</div></div></button>`).join('')}</div><div class="flex spread"><h2>${filter||'精选目录'}</h2>${filter?link(pubs.find(x=>x[0]===filter)[2],'官网期刊目录')+'　'+(daily.feeds[filter]?'更新于 '+stamp(daily.feeds[filter].date):link(archives[pubs.findIndex(x=>x[0]===filter)],'历史期号')):''}</div>${filter==='The Atlantic'?'<p>'+link('https://www.theatlantic.com/magazine/toc/2025/02/','2025 年 2 月刊')+'　'+link('https://www.theatlantic.com/magazine/toc/2025/01/','2025 年 1 月刊')+'</p>':''}<small>${Object.keys(daily.feeds).length} 个栏目每日同步 · 其他刊物为手选链接，部分需订阅</small><div class=list>${pubs.slice().sort((a,b)=>Number(!!daily.feeds[b[0]])-Number(!!daily.feeds[a[0]])).flatMap(([m,z,u,rows])=>rows.filter(r=>(!filter||filter===m)&&match(m+z+r.join(' '))).map(([c,t,url,d])=>`<a class=row href="${E(url)}" target=_blank rel=noreferrer><div><h3>${E(t)}</h3><small>${m}　·　${E(c)}　${E(d)}</small></div><span>原文 ↗</span></a>`)).join('')||none}</div>`;return}
if(page===2){
let due=db.words.filter(x=>x.due<=Date.now())
out.innerHTML=`<div class="flex spread" style="margin-top:24px"><span><button class=soft onclick="notebook()">我的摘录</button>　已收藏 ${db.words.length} 项　·　待复习 ${due.length}</span><button class=primary onclick="begin()" ${db.words.length?'':'disabled'}>${due.length?'开始复习':'自由复习'}</button></div><div class=list>${db.words.map((x,i)=>`<div class=row><div><h3>${E(x.w)}</h3>${E(x.z)}<small>${E(get(x.id).t)} · ${x.due>Date.now()?new Date(x.due).toLocaleDateString():'待复习'}</small></div><span><button onclick="speak(db.words[${i}].w)">朗读</button>　<button onclick="read(${x.id})">原文</button>　<button onclick="db.words.splice(${i},1);save();list()">移除</button></span></div>`).join('')||'<footer>在精读文章中点击标注，或选中词句添加到生词本。</footer>'}</div>`;return}
let rows=items.filter(x=>(page!==0||!level||difficulty(x).rank===Number(level))&&match(x.m+x.t+x.z+x.c+x.date)&&(!filter||x.c===filter))
if(page===3)rows=rows.filter(x=>db.read[x.i]).sort((x,y)=>db.read[y.i].time-db.read[x.i].time)
let prog=x=>Math.round((db.read[x.i]?.done.length||0)*100/x.p.length)
out.innerHTML=`<div class=list>${rows.map(x=>`<button class=row onclick="read(${x.i})"><span class=tag>${E(x.c)}</span><div><h3>${E(x.t)}</h3><small>${E(x.m)}　${E(x.date)} · ${badge(x)} · ${coverage(x)}</small></div><span>${prog(x)?prog(x)+'%':db.read[x.i]?'继续':'未读'}　→</span></button>`).join('')||none}</div><footer>Folio　 /　阅读记录仅存于当前浏览器</footer>`
}

let audio,record,selected=''
function stopAudio(){audio=null;window.speechSynthesis?.cancel();if($('#play'))$('#play').textContent='朗读全文'}
function speak(s,next){
stopAudio()
if(!window.speechSynthesis){alert('当前浏览器不支持朗读');return}
let u=audio=new SpeechSynthesisUtterance(s);u.lang='en-US';u.rate=rate
u.onend=()=>{if(audio===u){audio=null;if(next)next();else stopAudio()}}
u.onerror=()=>{if(audio===u){stopAudio();alert('朗读不可用，请检查设备的英语语音包。')}}
speechSynthesis.speak(u)
}
rate=db.speed||1
function play(i=0){
if(i>=a.p.length)return stopAudio()
speak(a.p[i][0],()=>play(i+1))
if(audio)$('#play').textContent='停止朗读'
}
function modal(title,body){dlg.innerHTML=`<div class="flex spread"><h2>${title}</h2><button aria-label="关闭" onclick="dlg.close()">✕</button></div>${body}`;dlg.showModal()}
function read(n){pauseClock();
stopAudio();id=n;a=get(id);selected='';record=db.read[id]??={time:0,done:[],pos:0,notes:[]};record.time=Date.now();save();scrollTo(0,0);reader()
if(record.pos)$('#p'+record.pos)?.scrollIntoView()
}
function notes(){return [...record.notes,...a.w]}
function marked(s){
let spans=[]
notes().forEach(([w],i)=>{let pos=0;while((pos=s.indexOf(w,pos))!==-1){if(!spans.some(x=>x.pos<pos+w.length&&x.end>pos))spans.push({pos,end:pos+w.length,i,w});pos+=w.length}})
let prev=0,html=''
for(let x of spans.sort((a,b)=>a.pos-b.pos)){html+=E(s.slice(prev,x.pos))+`<span class="hit ${x.w.length>36?'sent':''}" tabindex="0" role="button" onkeydown="if(event.key==='Enter')gloss(${x.i})" >${E(x.w)}</span>`;prev=x.end}
return html+E(s.slice(prev))
}
function reader(){selected="";
let bilingual=a.p.every(p=>p[1]),mode=bilingual?db.mode:0
main.innerHTML=`<div class="reader ${db.width||'wide'} ${db.parallel&&mode===1?'parallel':''}" style="--size:${db.size||23}px;--leading:${db.leading||1.78}"><div class="flex spread"><button onclick="stopAudio();draw();scrollTo(0,0)">← 返回列表</button><button onclick="showRating()" class=ratingInfo>${badge(a)}　ⓘ</button><small>${E(a.m)}　${E(a.date)}</small></div><h1>${E(a.t)}</h1><div class=subtitle>${E(a.z)}</div><div class=byline>${E(a.by)}</div>${a.daily?`<small class=source style="margin-top:8px">${link(a.url,a.kind==="abstract"?"研究摘要 · 论文原文":a.m+" 原文")}　·　${a.kind==="abstract"||a.m==="Our World in Data"?link(a.license,"CC BY 4.0"):link("https://creativecommons.org/licenses/by/3.0/","CC BY 3.0")}　·　${a.kind==="abstract"?"仅收录摘要正文 · 已重新分段 · 中文机译供学习，请以英文为准":a.kind==="feature"?"英文正文 · Folio 非官方机译，未经原作者或出版方认可 · 图表、媒体和脚注见原文":"中文机器翻译，仅供精读，未收录图片及独立引文"}</small>`:""}
${a.prompt?`<div class="readPrompt">读前思考　${E(a.prompt)}</div>`:""}<div class="worklinks"><button onclick="outline()">段落主旨与逻辑</button><button onclick="stance()">观点与态度</button><button onclick="sentences()">写作佳句</button><button onclick="notebook()">我的摘录</button><button onclick="reflect()">读后复述</button></div>${examBar()}<small class=hint style="margin-top:8px">轻点单词或划选查词${syntax[id]?" · 点 AI 拆句查看主干和从句":" · 私人导入仅本地查词"}</small><div class=tools><div class=seg>${bilingual?['英','双','中'].map((x,i)=>`<button class="${mode===i?'on':''}" onclick="formatChange('mode',${i})">${x}</button>`).join(''):''}</div>${mode===1?`<button class="desktop ${db.parallel?'on':''}" onclick="formatChange('parallel',!db.parallel)">左右对照</button>`:''}<button onclick="typography()">Aa 排版</button><button id=play onclick="audio?stopAudio():play()">朗读全文</button><select aria-label=语速 onchange="rate=+this.value;db.speed=rate;save()">${[.75,1,1.25].map(x=>`<option value=${x} ${x===rate?'selected':''}>${x}×</option>`).join('')}</select><button onclick="addNote()" onmousedown="event.preventDefault()">划词标注</button><button class=focusBtn onclick="setFocus(!focusMode)">沉浸阅读</button><button class=theme onclick="swapTheme()"></button><small class=right>已读 ${record.done.length}/${a.p.length}</small><i class=readmeter style="width:${100*record.done.length/a.p.length}%"></i></div>
${a.p.map(([en,zh],i)=>`<section id=p${i} class=block><div class=flex>§ ${String(i+1).padStart(2,'0')}<button onclick="speak(a.p[${i}][0])">▷ 朗读</button>${syntax[id]?.[i]?`<button class=parseBtn onclick="analyzeBlock(${i})">AI 拆句</button>`:""}${mode===0&&zh?`<button onclick="revealZh(this,${i})">看译文</button>`:""}<button onclick="sentences(${i})">摘句</button><button class="right ${record.done.includes(i)?'done':''}" onclick="done(${i})">${record.done.includes(i)?'✓ 已读':'标为已读'}</button></div>${mode!==2?`<p class=en lang=en>${studyMarkup(en)}</p>`:''}${mode!==0?`<p class=zh>${E(zh)}</p>`:''}</section>`).join('')}
<div class="flex spread endRead"><button class=soft onclick="reflect()">读后复述</button><button class=examStart onclick="startPractice()">阅读理解${manualQuestions[id]?" · 5 题":""}</button><button onclick="train(id)">纯英文计时</button></div><footer>${location.protocol==="file:"?"本地词典 ECDICT":link("./ECDICT-LICENSE.txt","ECDICT 词典许可")}　·　${a.daily?link(a.url,'查看原文及图文资料'):a.url?link(a.url,'公版原文 · 选段分段及中文译注由本站整理'):'个人导入'} </footer><button class=primary onclick="record.done=a.p.map((_,i)=>i);record.pos=0;save();go(3)">完成阅读 ✓</button></div>`
applyTheme();if(focusMode)setFocus(true)
}
document.addEventListener('selectionchange',()=>{let s=getSelection();if(s.rangeCount&&s.anchorNode?.parentElement?.closest('.en'))selected=s.toString().trim()})
addEventListener('scroll',()=>{if(!$('.reader'))return;let pos=0;for(let el of document.querySelectorAll('.block'))if(el.getBoundingClientRect().top<innerHeight*.48)pos=+el.id.slice(1);if(record.pos!==pos){record.pos=pos;save()}})
function done(i){record.done=record.done.includes(i)?record.done.filter(x=>x!==i):record.done.concat(i);record.pos=i;save();stopAudio();reader()}
function gloss(i){
let [w,z]=notes()[i],idx=db.words.findIndex(x=>x.w===w&&x.id===id)
modal('词句释义',`<h3>${E(w)}</h3><p>${E(z)}</p><div class=flex><button class=soft onclick="speak(notes()[${i}][0])">朗读</button><button class=primary id=fav>${idx<0?'收藏到生词本':'取消收藏'}</button></div>`)
$('#fav').onclick=()=>{if(idx<0)db.words.unshift({w,z,id,due:0,level:0});else db.words.splice(idx,1);save();dlg.close();notify(idx<0?'已收藏':'已移除')}
}
function addNote(){
modal('划词标注',`<input id=word placeholder="选中或输入原文词句" value="${E(selected)}"><textarea id=meaning placeholder="中文释义或笔记"></textarea><button id=make class=primary>标注并收藏</button><p id=error></p>`)
$('#make').onclick=()=>{let w=$('#word').value.trim(),z=$('#meaning').value.trim();if(!w||!z||!a.p.some(p=>p[0].includes(w)))return $('#error').textContent='请填写文中原句和释义，注意大小写。'
record.notes.unshift([w,z]);let item=db.words.find(x=>x.w===w&&x.id===id);if(item)item.z=z;else db.words.unshift({w,z,id,due:0,level:0});save();dlg.close();selected='';stopAudio();reader()}
}
function begin(){queue=db.words.filter(x=>x.due<=Date.now());if(!queue.length)queue=db.words.slice();quiz()}
function quiz(){
stopAudio()
if(!queue.length){go(2);notify('本轮复习完成');return}
let x=queue[0]
main.innerHTML=`<button onclick="go(2)">← 生词本</button><div class=review>本轮剩余 ${queue.length} 项<h3>${E(x.w)}</h3><button onclick="speak(queue[0].w)">▷ 朗读</button><div class=flex><button class=primary onclick="this.parentElement.hidden=true;this.remove();$('#answer').hidden=false">显示释义</button></div><div hidden id=answer>${E(x.z)}<div class=flex><button class=soft onclick="grade(false)">再认 · 10 分钟</button><button class=primary onclick="grade(true)">记住 · ${days(x)} 天</button></div></div></div>`
}
function days(x){return [1,3,7,14,30,60][Math.min(5,x.level)]}
function grade(ok){let x=queue.shift();x.due=Date.now()+(ok?days(x)*86400000:600000);x.level=ok?x.level+1:0;save();quiz()}
function upload(){
stopAudio()
modal('导入文章',`<small>粘贴文本或选择 TXT、Markdown。每段用空行隔开，译文与英文段数需一致。</small><input type=file accept=".txt,.md" id=file><input id=title placeholder="文章标题"><input id=pub placeholder="刊物名及期号（选填）"><input id=cat placeholder="栏目（选填）"><textarea rows=5 id=english placeholder="英文原文"></textarea><textarea rows=4 id=chinese placeholder="对应中文译文（选填）"></textarea><small>词句标注选填，每行一条，用 | 分隔英文和释义。</small><textarea id=terms placeholder="原文词句 | 中文解释"></textarea><button class=primary id=submit>保存并阅读</button><p id=error></p>`)
$('#file').onchange=async e=>{let f=e.target.files[0];if(f){$('#english').value=await f.text();if(!$('#title').value)$('#title').value=f.name.replace(/\.[^.]+$/,'')}}
$('#submit').onclick=()=>{
let val=s=>$(s).value.trim(),split=s=>val(s)?val(s).split(/\r?\n\s*\r?\n/).map(x=>x.trim()):[],t=val('#title'),en=split('#english'),zh=split('#chinese'),err=s=>$('#error').textContent=s
if(!t||!en.length)return err('请输入标题和原文。')
if(zh.length&&zh.length!==en.length)return err(`英文 ${en.length} 段，中文 ${zh.length} 段，请核对。`)
db.mode=zh.length?1:0;let w=val('#terms').split('\n').filter(s=>s.trim()).map(s=>s.split('|').map(x=>x.trim()))
if(w.some(([x,y])=>!x||!y||!en.some(s=>s.includes(x))))return err('请检查标注格式及英文是否出现在原文中。')
db.imports.push({t,c:val('#cat')||'导入',m:val('#pub')||'个人导入',date:'',z:'',by:'',p:en.map((s,i)=>[s,zh[i]||'']),w})
if(!save()){db.imports.pop();return err('存储空间不足')}
dlg.close();go(0);read(all().length-1)
}}

const ranks=['短文待评','轻松','适中','进阶','较难','挑战']
const ratings=new WeakMap()
let level='',focusMode=false
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'sentence'}):null
function difficulty(x){
 if(ratings.has(x.p))return ratings.get(x.p)
 let total=0,long=0,n=0,complex=0
 for(let [en] of x.p){
  const lines=segmenter?Array.from(segmenter.segment(en),s=>s.segment):en.split(/[.!?]+\s+/)
  for(let line of lines){
   const words=line.match(/[a-z]+(?:['’-][a-z]+)*/gi)||[]
   if(!words.length)continue
   total+=words.length;long+=words.filter(w=>w.replace(/['’-]/g,'').length>=7).length
   n++;if(words.length>=30)complex++
  }
 }
 const mean=total/(n||1),share=100*long/(total||1),score=Math.round(mean+share)
 const rank=total<50?0:1+[35,45,53,60].filter(k=>score>=k).length
 const result={total,n,mean:mean.toFixed(1),share:share.toFixed(1),complex,score,rank}
 ratings.set(x.p,result);return result
}
function badge(x){
 const d=difficulty(x)
 return `<span class="rank r${d.rank}">${ranks[d.rank]}</span>　${d.total} 词`
}
function showRating(){
 let d=difficulty(a)
 modal('阅读难度 · '+ranks[d.rank],`<p>${d.total} 词，约 ${d.n} 句，其中 ${d.complex} 句至少 30 词。</p><p>平均每句 ${d.mean} 词，长词占比 ${d.share}%（至少 7 个字母）。</p>
 <p>${d.rank?`两项数值相加取整，本文得分 ${d.score}。`:'少于 50 词，仅显示统计。'}短篇、专名和缩写可能影响估算。</p>
 <small>轻松 &lt;35 · 适中 35–44 · 进阶 45–52 · 较难 53–59 · 挑战 ≥60。仅估计文本复杂度，与考试分数及大纲等级无对应关系。</small>`)
}
function applyTheme(){
 document.documentElement.classList.toggle('night',!!db.night)
 for(let b of document.querySelectorAll('.theme')){
  b.innerHTML=db.night?'☀ 日间':'☾ 夜间'
  b.setAttribute('aria-pressed',String(!!db.night))
 }
}
function swapTheme(){db.night=!db.night;applyTheme();save()}
function setFocus(on){
 let anchor=[...document.querySelectorAll('.block')].find(e=>e.getBoundingClientRect().bottom>120)
 let top=anchor?.getBoundingClientRect().top
 focusMode=on
 document.body.classList.toggle('focus',on)
 document.querySelectorAll('.focusBtn').forEach(b=>{b.textContent=on?'退出沉浸':'沉浸阅读';b.setAttribute('aria-pressed',String(on))})
 if(anchor&&top<150)scrollBy(0,anchor.getBoundingClientRect().top-Math.max(top,110-anchor.offsetHeight))
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&focusMode&&!dlg.open&&tip.hidden)setFocus(false)
},true)
applyTheme()


/*STUDY*/
/*HOME*/
go(0)



function formatChange(key,val){
 const anchor=Array.from(document.querySelectorAll('.block')).find(el=>el.getBoundingClientRect().bottom>$('.tools').offsetHeight+12)
 const top=anchor?.getBoundingClientRect().top
 db[key]=val;if(key==='width')db.parallel=false;save();stopAudio();reader()
 if(top<100&&anchor){let current=$('#'+anchor.id);scrollBy(0,current.getBoundingClientRect().top-Math.max(top,100-current.offsetHeight))}
}
function typography(){
 modal('阅读排版',`<label class=pref>正文宽度<select onchange="formatChange('width',this.value)">${[['compact','紧凑'],['wide','宽版'],['fluid','铺满']].map(([k,v])=>`<option value="${k}" ${(db.width||'wide')===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class=pref>文字大小<select onchange="formatChange('size',+this.value)">${[19,21,23,25,28,32].map(x=>`<option value="${x}" ${(db.size||23)===x?'selected':''}>${x} px</option>`).join('')}</select></label>
 <label class=pref>段内行距<select onchange="formatChange('leading',+this.value)">${[1.55,1.78,2,2.2].map(x=>`<option value="${x}" ${(db.leading||1.78)===x?'selected':''}>${x} 倍</option>`).join('')}</select></label>
 <div class="pref"><button onclick="db.size=23;db.leading=1.78;db.parallel=false;formatChange('width','wide');dlg.close()">恢复默认</button><button class=primary onclick="dlg.close()">完成</button></div>`)
}



