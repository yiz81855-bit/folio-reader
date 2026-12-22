function masthead(){
 const today=new Date()
 $('header .dateline').innerHTML=`<time>${today.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</time><span>${today.toLocaleDateString('zh-CN',{weekday:'long'})}　/　外刊精读</span>`
}
function libraryPage(){
 const [title,caption,placeholder]=[
  [],['外刊目录','Publications','搜索标题、刊物或主题'],
  ['生词本','Vocabulary','搜索单词、释义或出处'],
  ['阅读记录','Reading History','搜索文章或刊物']
 ][page]
 main.innerHTML=`<section class="issue journal"><div class=journalHead>
 <h1>${title}<i lang=en>${caption}</i></h1>
 <label class=journalSearch><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden=true><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input aria-label="${placeholder}" type=search placeholder="${placeholder}" value="${E(query)}" oninput="query=this.value.trim().toLowerCase();window.list()"></label></div>
 <div id=list></div></section>`
 list()
}
function emptyLibrary(message){
 return `<div class=emptyLibrary><p>${query?'没有找到匹配的内容':message}</p>${query?'<button onclick="query=\'\';libraryPage()">清除搜索</button>':'<button onclick="go(0)">前往精读书架 →</button>'}</div>`
}
function pubIndex(match){
 const archives=['https://www.theatlantic.com/magazine/backissues/','https://archive.nationalgeographic.com/','https://www.economist.com/weeklyedition/archive']
 const sel=pubs.findIndex(([m])=>m===filter)
 const choices=[['','全部刊物'],...pubs]
 const articles=pubs.flatMap(([m,z,u,rows])=>rows.filter(r=>(!filter||m===filter)&&match(m+z+r.join(' '))).map(([tag,t,url,d=''])=>({m,tag,t,url,d})))
 const dateKey=d=>/^\d{4}/.test(d)?d.replace(/ · /g,'-'):''
 articles.sort((a,b)=>dateKey(b.d).localeCompare(dateKey(a.d)))
 const links=sel<0?'':link(pubs[sel][2],'刊物主页')+(daily.feeds[filter]?`<span>更新于 ${stamp(daily.feeds[filter].date)}</span>`:link(archives[sel],'往期归档'))
 return `<div class=pubSpread><aside class=pubRail>
 <div class=pubChoices>${choices.map(([m,z],i)=>`<button aria-pressed="${m===filter}" onclick="choosePub(${i-1})"><span>${E(m||z)}</span>${m?`<small>${E(z)}</small>`:''}</button>`).join('')}</div>
 <select aria-label="选择刊物" onchange="choosePub(+this.value)">${choices.map(([m,z],i)=>`<option value="${i-1}" ${filter===m?'selected':''}>${E(m?m+' · '+z:z)}</option>`).join('')}</select></aside>
 <div class=pubResults><div class=journalBar><h2>${E(filter||'近期文章')} <i>${articles.length}</i></h2><div class=journalActions>${links}</div></div>
 ${filter==='The Atlantic'?'<div class=journalActions>'+link('https://www.theatlantic.com/magazine/toc/2025/02/','2025 年 2 月刊')+link('https://www.theatlantic.com/magazine/toc/2025/01/','2025 年 1 月刊')+'</div>':''}
 ${articles.map(x=>`<a class=pubEntry href="${E(x.url)}" rel="noopener noreferrer" target=_blank><div><div class=journalMeta><cite>${E(x.m)}</cite><span>${E(x.tag)}</span><span>${E(x.d)}</span></div><h3 lang=en>${E(x.t)}</h3></div><span class=outArrow aria-label="打开原文">↗</span></a>`).join('')||emptyLibrary('本刊暂无文章')}</div></div>`
}
function choosePub(i){
 filter=pubs[i]?.[0]||''
 const rail=$('.pubChoices'),old=rail.scrollTop
 list();$('.pubChoices').scrollTop=old
 if($('.pubSpread').getBoundingClientRect().top<0)$('.pubSpread').scrollIntoView()
}
function filterLine(options){
 return `<div class=filterLine>${options.map(([k,name,n])=>`<button aria-pressed="${filter===k}" onclick="filter='${k}';list()">${name}<i>${n}</i></button>`).join('')}</div>`
}
function wordLedger(match){
 const now=Date.now(),due=db.words.filter(x=>x.due<=now).length
 const words=db.words.map((x,i)=>({x,i})).filter(({x})=>(!filter||x.due<=now)&&match(x.w+' '+x.z+' '+get(x.id).t)).reverse()
 return `<div class=journalBar>${filterLine([['','全部词句',db.words.length],['due','待复习',due]])}
 <div class=journalActions><button onclick="notebook()">摘录句库</button>${db.words.length?`<button class=reviewGo onclick="begin()">${due?'开始复习':'自由复习'} →</button>`:''}</div></div>
 ${words.map(({x,i})=>`<article class=wordEntry><div><h3 lang=en>${E(x.w)}</h3><small>${x.due<=now?'待复习':'下次复习 · '+new Date(x.due).toLocaleDateString('zh-CN')}</small></div><div><p>${E(x.z)}</p><button class=wordSource onclick="read(${x.id})">${E(get(x.id).t)} ↗</button></div>
 <div class=journalActions><button onclick="speak(db.words[${i}].w)">朗读</button><button onclick="read(${x.id})">原文</button><button class=removeWord onclick="removeWord(${i})">移除</button></div></article>`).join('')||emptyLibrary(filter?'今天的词句已复习完':'读文章时，选中词句即可收藏到这里。')}`
}
function removeWord(i){
 if(confirm('从生词本移除「'+db.words[i].w+'」及其复习记录？')){db.words.splice(i,1);save();list()}
}
function readingJournal(items,match){
 const rows=items.filter(x=>db.read[x.i]).sort((x,y)=>db.read[y.i].time-db.read[x.i].time)
 const completed=x=>db.read[x.i].done.length>=x.p.length
 const count=rows.filter(completed).length
 const visible=rows.filter(x=>(!filter||completed(x)===(filter==='done'))&&match(x.m+x.t+x.z+x.c+x.date))
 let day=''
 return `<div class=journalBar>${filterLine([['','全部',rows.length],['open','阅读中',rows.length-count],['done','已读完',count]])}<div class=journalActions><button onclick="reflectionList()">阅读笔记</button><button onclick="reviewShelf()">练习记录</button><button onclick="progressReport()">统计</button></div></div>
 ${visible.map(x=>{
 const record=db.read[x.i],date=new Date(record.time),label=date.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})
 const heading=day===label?'':`<h2 class=dayHeading>${label}</h2>`
 day=label
 const pct=completed(x)?100:Math.min(99,Math.round(record.done.length*100/x.p.length))
 return heading+`<button class=historyEntry onclick="read(${x.i})">${cover(x,'journalArt')}<div>
 <div class=journalMeta><cite>${E(x.m)}</cite><span>${difficulty(x).total} 词</span><span>${date.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</span></div>
 <h3 lang=en>${E(x.t)}</h3>${x.z?`<div class=featureZh>${E(x.z)}</div>`:''}</div>
 <div class=journalProgress><span>${completed(x)?'已读完':'继续阅读'}　${pct}%</span><progress value="${pct}" max="100"></progress></div></button>`
 }).join('')||emptyLibrary(filter?'该分类下暂无文章':'读过的文章会按日期保存在这里。')}`
}
