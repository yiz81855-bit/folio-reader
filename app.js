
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
function go(n){sectionKey="reading";pauseClock();fresh=false;topic="";spanKey="";order="fit";level="";stopAudio();page=n;filter='';query='';scrollTo(0,0);draw()}
function draw(){if(focusMode)setFocus(false);
$('nav').innerHTML=['精读书架','外刊目录','生词本','阅读记录'].map((s,i)=>`<button class="${i===page?'on':''}" onclick="go(${i})">${s}</button>`).join('')
if(page===0){home();return}
main.innerHTML=`<div class="flex spread"><h1>${['书架','外刊目录','生词本','阅读记录'][page]}</h1>${page<2?`<div class="flex filters">${page===0?`<select aria-label="按难度筛选" onchange="level=this.value;list()"><option value="">全部难度</option>${ranks.map((t,i)=>`<option value="${i}" ${level===String(i)?"selected":""}>${t}</option>`).join("")}</select>`:""}<input type=search placeholder="搜索标题或刊物" oninput="query=this.value.toLowerCase().trim();window.list()"></div>`:''}${page===3?`<div class=flex><button class=soft onclick="reflectionList()">阅读笔记</button><button class=soft onclick="reviewShelf()">练习记录</button><button class=soft onclick="progressReport()">统计</button></div>`:""}</div><div id="list"></div>`
list()
}
function link(url,label){return `<a target="_blank" rel="noopener noreferrer" href="${E(url)}">${E(label)} ↗</a>`}
function list(){
let archives=['https://www.theatlantic.com/magazine/backissues/','https://archive.nationalgeographic.com/','https://www.economist.com/weeklyedition/archive'];let out=$('#list'),items=[...daily.articles.map((x,i)=>({...x,i:-1-i})).sort((a,b)=>b.date.localeCompare(a.date)),...all().map((x,i)=>({...x,i}))],match=x=>x.toLowerCase().includes(query),tabs=arr=>`<div class=tabs>${['',...new Set(arr)].map((s,i)=>`<button class="${filter===s?'on':''}" onclick="filter=this.dataset.f;list()" data-f="${E(s)}">${E(s||'全部')}</button>`).join('')}</div>`,none='<footer>暂无内容</footer>'
if(page===0){shelf(items);return}
if(page===1){
out.innerHTML=`<div class=grid>${pubs.map(([m,z,u],i)=>`<button class=card onclick="filter=filter===pubs[${i}][0]?'':pubs[${i}][0];list()" style="${filter===m?'border-color:#174f47':''}"><div class="flex pad"><div class="badge b${i}">${m[0]}</div><div><h3>${m}</h3>${z}</div></div></button>`).join('')}</div><div class="flex spread"><h2>${filter||'近期目录'}</h2>${filter?link(pubs.find(x=>x[0]===filter)[2],'刊物主页')+'　'+(daily.feeds[filter]?'更新于 '+stamp(daily.feeds[filter].date):link(archives[pubs.findIndex(x=>x[0]===filter)],'往期归档')):''}</div>${filter==='The Atlantic'?'<p>'+link('https://www.theatlantic.com/magazine/toc/2025/02/','2025 年 2 月刊')+'　'+link('https://www.theatlantic.com/magazine/toc/2025/01/','2025 年 1 月刊')+'</p>':''}<div class=list>${pubs.slice().sort((a,b)=>Number(!!daily.feeds[b[0]])-Number(!!daily.feeds[a[0]])).flatMap(([m,z,u,rows])=>rows.filter(r=>(!filter||filter===m)&&match(m+z+r.join(' '))).map(([c,t,url,d])=>`<a class=row href="${E(url)}" target=_blank rel=noreferrer><div><h3>${E(t)}</h3><small>${m}　·　${E(c)}　${E(d)}</small></div><span>原文 ↗</span></a>`)).join('')||none}</div>`;return}
if(page===2){
let due=db.words.filter(x=>x.due<=Date.now())
out.innerHTML=`<div class="flex spread" style="margin-top:20px"><span><button class=soft onclick="notebook()">摘录句库</button>　共 ${db.words.length} 词${due.length?' · 待复习 '+due.length:''}</span><button class=primary onclick="begin()" ${db.words.length?'':'disabled'}>${due.length?'开始复习':'自由复习'}</button></div><div class=list>${db.words.map((x,i)=>`<div class=row><div><h3>${E(x.w)}</h3>${E(x.z)}<small>${E(get(x.id).t)} · ${x.due>Date.now()?new Date(x.due).toLocaleDateString():'待复习'}</small></div><span><button onclick="speak(db.words[${i}].w)">朗读</button>　<button onclick="read(${x.id})">原文</button>　<button onclick="db.words.splice(${i},1);save();list()">移除</button></span></div>`).join('')||'<footer>暂无收藏词句</footer>'}</div>`;return}
let rows=items.filter(x=>(page!==0||!level||difficulty(x).rank===Number(level))&&match(x.m+x.t+x.z+x.c+x.date)&&(!filter||x.c===filter))
if(page===3)rows=rows.filter(x=>db.read[x.i]).sort((x,y)=>db.read[y.i].time-db.read[x.i].time)
let prog=x=>Math.round((db.read[x.i]?.done.length||0)*100/x.p.length)
out.innerHTML=`<div class=list>${rows.map(x=>`<button class=row onclick="read(${x.i})"><span class=tag>${E(x.c)}</span><div><h3>${E(x.t)}</h3><small>${E(x.m)}　${E(x.date)} · ${badge(x)}</small></div><span>${prog(x)?prog(x)+'%':'继续'}</span></button>`).join('')||none}</div>`
}

let audio,record,selected='',audioIdx=-1,audioMode='',audioPaused=false
function syncAudioUI(){
 const full=!!audio&&audioMode==='all'
 if($('#play')){$('#play').textContent=full?(audioPaused?'继续':'暂停'):'朗读';$('#play').classList.toggle('on',full)}
 document.querySelectorAll('.block').forEach(el=>el.classList.toggle('speaking',!!audio&&audioIdx===+el.id.slice(1)))
 document.querySelectorAll('.speakBtn').forEach(b=>{
  const on=!!audio&&audioIdx===+b.dataset.p
  b.textContent=on?(audioPaused?'继续':'暂停'):'朗读'
  b.classList.toggle('on',on)
 })
 const bar=$('#audioBar')
 if(!bar)return
 if(!audio||audioIdx<0||!a?.p?.[audioIdx]){bar.hidden=true;return}
 bar.hidden=false
 bar.innerHTML=`<span class=audioMeta><b>§ ${String(audioIdx+1).padStart(2,'0')} / ${String(a.p.length).padStart(2,'0')}</b><small>${audioMode==='all'?'全文':'本段'}</small></span><div class=audioCtrls><button onclick="stepAudio(-1)" ${audioIdx<=0?'disabled':''} aria-label="上一段">上一段</button><button class=primary onclick="toggleAudio()">${audioPaused?'继续':'暂停'}</button><button onclick="stepAudio(1)" ${audioIdx>=a.p.length-1?'disabled':''} aria-label="下一段">下一段</button><select class=rateSel aria-label="语速" onchange="setRate(+this.value)">${[.75,1,1.25,1.5].map(x=>`<option value=${x} ${x===rate?'selected':''}>${x}×</option>`).join('')}</select><button onclick="stopAudio()" aria-label="关闭朗读">✕</button></div>`
}
function stopAudio(){audio=null;audioIdx=-1;audioMode='';audioPaused=false;window.speechSynthesis?.cancel();syncAudioUI()}
function speak(s,next,meta){
 if(!s)return
 audio=null;audioPaused=false;window.speechSynthesis?.cancel()
 if(!window.speechSynthesis){notify('当前浏览器不支持语音朗读');return}
 audioIdx=meta?meta.idx:-1;audioMode=meta?meta.mode:''
 let u=audio=new SpeechSynthesisUtterance(s);u.lang='en-US';u.rate=rate
 u.onend=()=>{if(audio===u){audio=null;if(next)next();else stopAudio()}}
 u.onerror=e=>{if(audio===u&&e?.error!=='interrupted'&&e?.error!=='canceled'){stopAudio();notify('朗读暂不可用，请检查系统英语语音包')}}
 speechSynthesis.speak(u);syncAudioUI()
}
rate=db.speed||1
function scrollParaIfNeeded(i){
 const el=$('#p'+i);if(!el)return
 const r=el.getBoundingClientRect()
 if(r.top<86||r.bottom>innerHeight-84)el.scrollIntoView({behavior:'smooth',block:'center'})
}
function play(i=0){
 if(!a?.p?.length||i>=a.p.length)return stopAudio()
 scrollParaIfNeeded(i)
 speak(a.p[i][0],()=>play(i+1),{idx:i,mode:'all'})
}
function playPara(i){
 if(!a?.p?.[i])return
 if(audio&&audioIdx===i){toggleAudio();return}
 scrollParaIfNeeded(i)
 speak(a.p[i][0],null,{idx:i,mode:'para'})
}
function toggleFullPlay(){
 if(audio&&audioMode==='all')toggleAudio()
 else play(0)
}
function toggleAudio(){
 if(!audio)return
 if(!audioPaused){window.speechSynthesis?.pause();audioPaused=true;syncAudioUI();return}
 window.speechSynthesis?.resume();audioPaused=false
 if(!window.speechSynthesis?.speaking&&audioIdx>=0&&a?.p?.[audioIdx]){
  if(audioMode==='all')play(audioIdx);else speak(a.p[audioIdx][0],null,{idx:audioIdx,mode:'para'})
 }else syncAudioUI()
}
function stepAudio(dir){
 if(!a?.p?.length)return
 const next=audioIdx+dir
 if(next<0||next>=a.p.length)return
 if(audioMode==='all')play(next);else{scrollParaIfNeeded(next);speak(a.p[next][0],null,{idx:next,mode:'para'})}
}
function setRate(v){
 rate=v;db.speed=v;save()
 document.querySelectorAll('.rateSel').forEach(el=>el.value=String(v))
 if(audio&&audioIdx>=0&&a?.p?.[audioIdx]){
  const m=audioMode,k=audioIdx
  if(m==='all')play(k);else speak(a.p[k][0],null,{idx:k,mode:'para'})
 }
}
function modal(title,body){dlg.innerHTML=`<div class="flex spread dlgHead"><h2>${title}</h2><button aria-label="关闭" onclick="dlg.close()">✕</button></div>${body}`;dlg.showModal()}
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
function finishArticle(){
 if(!a?.p)return
 record.done=a.p.map((_,i)=>i);record.pos=0;save();stopAudio();notify('已标记全文读完');go(3)
}
function readerMore(on=$('.studyStrip')?.hidden){
 const panel=$('.studyStrip')
 if(!panel)return
 panel.hidden=!on;$('.moreBtn').setAttribute('aria-expanded',String(on))
}
function paragraphMode(on=!$('.reader')?.classList.contains('choosePara')){
 if(!$('#paraSwitch'))return
 hideParaMenu();readerMore(false)
 $('.reader').classList.toggle('choosePara',on)
 $('#paraSwitch').setAttribute('aria-pressed',String(on))
 if(on)notify('点段落旁的 ··· 可朗读、拆句、看译文或摘句')
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open){hideParaMenu();readerMore(false);paragraphMode(false)}
})
document.addEventListener('click',e=>{
 if(!e.target.closest('.tools')&&!dlg.open)readerMore(false)
})
function hideParaMenu(){
 const m=$('#paraMenu');if(m)m.hidden=true
 document.querySelectorAll('.paraDot.open').forEach(b=>b.classList.remove('open'))
}
function openParaMenu(e,i){
 e.stopPropagation()
 const m=$('#paraMenu'),btn=e.currentTarget
 if(!m||!a?.p?.[i])return
 if(!m.hidden&&btn.classList.contains('open')){hideParaMenu();return}
 hideParaMenu();hideTip()
 btn.classList.add('open')
 const on=!!audio&&audioIdx===i,mode=a.p.every(p=>p[1])?db.mode:0,hasZh=!!$('#p'+i+' .zh')
 m.innerHTML=`<button onclick="hideParaMenu();playPara(${i})">${on?(audioPaused?'继续朗读':'暂停朗读'):'朗读'}</button>${syntax[id]?.[i]?`<button onclick="hideParaMenu();analyzeBlock(${i})">拆句</button>`:''}${mode===0&&a.p[i][1]?`<button onclick="hideParaMenu();toggleParaZh(${i})">${hasZh?'收起译文':'译文'}</button>`:''}<button onclick="hideParaMenu();sentences(${i})">摘句</button>`
 m.hidden=false
 const r=btn.getBoundingClientRect()
 m.style.left=Math.max(10,Math.min(innerWidth-m.offsetWidth-10,r.left))+'px'
 m.style.top=Math.max(8,r.bottom+m.offsetHeight+8>innerHeight?r.top-m.offsetHeight-4:r.bottom+4)+'px'
}
function toggleParaZh(i){
 const sec=$('#p'+i);if(!sec)return
 const zh=sec.querySelector('.zh')
 if(zh)zh.remove()
 else sec.insertAdjacentHTML('beforeend',`<p class=zh>${E(a.p[i][1])}</p>`)
}
document.addEventListener('pointerdown',e=>{if(!$('#paraMenu')?.contains(e.target)&&!e.target.closest?.('.paraDot'))hideParaMenu()})
window.addEventListener('scroll',hideParaMenu,{passive:true})
function reader(){selected="";hideParaMenu()
if(!a?.p)return
let bilingual=a.p.every(p=>p[1]),mode=bilingual?db.mode:0
main.innerHTML=`<div data-font="${E(db.typeface||'book')}" class="reader ${db.width||'wide'} ${db.parallel&&mode===1?'parallel':''}" style="--size:${db.size||21}px;--leading:${db.leading||1.82}"><div class="flex spread"><button onclick="stopAudio();draw();scrollTo(0,0)">← 返回</button><button onclick="showRating()" class=ratingInfo>${badge(a)}</button><small>${E(a.m)}　${E(a.date)}</small></div><div class=articleIntro><div><h1>${E(a.t)}</h1><div class=subtitle>${E(a.z)}</div></div>${cover(a,"front")}</div><div class=byline>${E(a.by)}${a.daily?`<span class=source><span>${link(a.url,a.kind==="abstract"?"论文原文":"原文")}</span><span>${a.kind==="abstract"||a.m==="Our World in Data"?link(a.license,"CC BY 4.0"):link("https://creativecommons.org/licenses/by/3.0/","CC BY 3.0")}</span>${a.kind==="abstract"?"<span>研究摘要</span>":""}</span>`:""}</div>
<div class=tools><div class=seg>${bilingual?['英','双','中'].map((x,i)=>`<button class="${mode===i?'on':''}" onclick="formatChange('mode',${i})">${x}</button>`).join(''):''}</div><button onclick="typography()">排版</button><button id=play onclick="toggleFullPlay()">朗读</button><button id=paraSwitch aria-pressed=false onclick="paragraphMode()">段落</button><button class=focusBtn onclick="setFocus(!focusMode)">沉浸</button><button class=moreBtn aria-expanded=false onclick="readerMore()">更多</button><button class=theme onclick="swapTheme()"></button><small class=right id=readCount>${record.done.length}/${a.p.length}</small><i class=readmeter id=readMeter style="width:${100*record.done.length/a.p.length}%"></i><div class="studyStrip" hidden><div class="worklinks"><button onclick="outline()">篇章脉络</button><button onclick="stance()">作者立场</button><button onclick="sentences()">佳句仿写</button><button onclick="notebook()">摘录</button><button onclick="reflect()">复述笔记</button></div>${examBar()}<div class="extraPrefs">${mode===1?`<button class="desktop ${db.parallel?'on':''}" onclick="formatChange('parallel',!db.parallel)">左右对照</button>`:''}<select class=rateSel aria-label=语速 onchange="setRate(+this.value)">${[.75,1,1.25,1.5].map(x=>`<option value=${x} ${x===rate?'selected':''}>${x}×</option>`).join('')}</select><button onclick="addNote()" onmousedown="event.preventDefault()">标注</button></div></div></div>
${a.p.map(([en,zh],i)=>`<section id=p${i} class=block><button class=paraDot onclick="openParaMenu(event,${i})" aria-label="第 ${i+1} 段操作">⋯</button>${mode!==2?`<p class=en lang=en>${studyMarkup(en)}</p>`:''}${mode!==0?`<p class=zh>${E(zh)}</p>`:''}</section>`).join('')}
<section class="endBar"><div class="flex endActions"><button class=soft onclick="train()">纯英文计时${record.lastWpm?` · ${record.lastWpm} WPM`:''}</button><button class=soft onclick="reflect()">读后复述</button><button class=soft onclick="startPractice()">阅读小测</button></div><button class=primary onclick="finishArticle()">读完本文</button></section><footer>${a.daily?"中文译文由 Folio 整理，含机器翻译，非原作者或出版方官方译文。<br>":""}${location.protocol==="file:"?"ECDICT":link("./ECDICT-LICENSE.txt","ECDICT")}　·　${a.daily?link(a.url,'原文链接'):a.url?link(a.url,'公版原文'):'个人导入'}</footer></div>`
applyTheme();syncAudioUI();if(focusMode)setFocus(true)
}
document.addEventListener('selectionchange',()=>{let s=getSelection();if(s.rangeCount&&s.anchorNode?.parentElement?.closest('.en'))selected=s.toString().trim()})
addEventListener('scroll',()=>{
 if(!$('.reader')||!a?.p)return
 let pos=0,changed=false
 for(let el of document.querySelectorAll('.block')){
  const r=el.getBoundingClientRect(),k=+el.id.slice(1)
  if(r.top<innerHeight*.52)pos=k
  if(r.bottom<innerHeight*.82&&!record.done.includes(k)){record.done.push(k);changed=true}
 }
 if(record.pos!==pos){record.pos=pos;changed=true}
 if(changed){
  save()
  if($('#readCount'))$('#readCount').textContent=`${record.done.length}/${a.p.length}`
  if($('#readMeter'))$('#readMeter').style.width=`${100*record.done.length/a.p.length}%`
 }
})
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
modal('导入文章',`<input type=file accept=".txt,.md" id=file><input id=title placeholder="文章标题"><div class="flex uploadMeta"><input id=pub placeholder="刊物或来源（选填）"><input id=cat placeholder="分类（选填）"></div><textarea rows=5 id=english placeholder="英文正文（段落之间空一行）"></textarea><textarea rows=4 id=chinese placeholder="中文译文（选填，段落数与英文一致）"></textarea><textarea rows=2 id=terms placeholder="自定义注释（选填，每行：英文词句 | 释义）"></textarea><p id=error class=errText></p><div class="flex spread dlgFoot"><small id=paraStat></small><div class=flex><button class=soft onclick="dlg.close()">取消</button><button class=primary id=submit>保存并阅读</button></div></div>`)
const split=s=>$(s).value.trim()?$(s).value.trim().split(/\r?\n\s*\r?\n/).map(x=>x.trim()):[]
const updateStat=()=>{
 const en=split('#english').length,zh=split('#chinese').length
 $('#paraStat').textContent=!en?'':!zh?`英文 ${en} 段`:en===zh?`英 / 中各 ${en} 段`:`英文 ${en} 段 · 中文 ${zh} 段`
}
$('#english').oninput=$('#chinese').oninput=updateStat
$('#file').onchange=async e=>{let f=e.target.files[0];if(f){$('#english').value=await f.text();if(!$('#title').value)$('#title').value=f.name.replace(/\.[^.]+$/,'');updateStat()}}
$('#submit').onclick=()=>{
let val=s=>$(s).value.trim(),t=val('#title'),en=split('#english'),zh=split('#chinese'),err=s=>$('#error').textContent=s
if(!t||!en.length)return err('请输入标题和英文原文。')
if(zh.length&&zh.length!==en.length)return err(`英文 ${en.length} 段，中文 ${zh.length} 段，请核对分段空行。`)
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
 if(on){readerMore(false);paragraphMode(false)}
 let anchor=[...document.querySelectorAll('.block')].find(e=>e.getBoundingClientRect().bottom>120)
 let top=anchor?.getBoundingClientRect().top
 focusMode=on
 document.body.classList.toggle('focus',on)
 document.querySelectorAll('.focusBtn').forEach(b=>{b.textContent=on?'退出沉浸':'沉浸';b.setAttribute('aria-pressed',String(on))})
 if(anchor&&top<150)scrollBy(0,anchor.getBoundingClientRect().top-Math.max(top,110-anchor.offsetHeight))
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&focusMode&&!dlg.open&&tip.hidden){setFocus(false);return}
 if(dlg.open||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return
 if($('.reader')&&a?.p){
  if(['1','2','3'].includes(e.key)&&a.p.every(p=>p[1])){
   const m=+e.key-1;formatChange('mode',m);notify('已切换：'+['纯英文','双语对照','纯中文'][m])
  }else if(e.key.toLowerCase()==='f'){
   setFocus(!focusMode)
  }else if(e.key===' '&&audio&&e.target===document.body){
   e.preventDefault();toggleAudio()
  }
 }
},true)
applyTheme()


/*STUDY*/
/*HOME*/
go(0)



function formatChange(key,val){
 const anchor=Array.from(document.querySelectorAll('.block')).find(el=>el.getBoundingClientRect().bottom>($('.tools')?.offsetHeight||48)+12)
 const top=anchor?.getBoundingClientRect().top
 db[key]=val;save();stopAudio();reader()
 if(top<100&&anchor){let current=$('#'+anchor.id);if(current)scrollBy(0,current.getBoundingClientRect().top-Math.max(top,100-current.offsetHeight))}
}
function typography(){
 const bi=a?.p?.every(p=>p[1])
 modal('阅读排版',`<label class=pref>英文字体<select aria-label=英文字体 onchange="formatChange('typeface',this.value)">${[['book','书刊 · Georgia'],['clean','简洁 · 系统无衬线'],['classic','经典 · Times']].map(([k,v])=>`<option value="${k}" ${(db.typeface||'book')===k?'selected':''}>${v}</option>`).join('')}</select></label><label class=pref>正文宽度<select onchange="formatChange('width',this.value)">${[['compact','紧凑'],['wide','宽版'],['fluid','铺满']].map(([k,v])=>`<option value="${k}" ${(db.width||'wide')===k?'selected':''}>${v}</option>`).join('')}</select></label>
 ${bi?`<label class=pref>双语排布<select onchange="db.mode=1;formatChange('parallel',this.value==='1')"><option value="0" ${!db.parallel?'selected':''}>上下对照</option><option value="1" ${db.parallel?'selected':''}>左右分栏（宽屏）</option></select></label>`:''}
 <label class=pref>文字大小<select onchange="formatChange('size',+this.value)">${[18,20,21,23,25,28].map(x=>`<option value="${x}" ${(db.size||21)===x?'selected':''}>${x} px</option>`).join('')}</select></label>
 <label class=pref>段内行距<select onchange="formatChange('leading',+this.value)">${[1.6,1.82,2,2.2].map(x=>`<option value="${x}" ${(db.leading||1.82)===x?'selected':''}>${x} 倍</option>`).join('')}</select></label>
 <div class="pref"><button class=soft onclick="db.typeface='book';db.size=21;db.leading=1.82;db.parallel=false;formatChange('width','wide');dlg.close()">恢复默认</button><button class=primary onclick="dlg.close()">完成</button></div>`)
}
