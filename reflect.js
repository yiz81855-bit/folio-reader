db.reflections??={}
function readingDesk(items,latest,picks){
 const count=items.filter(x=>x.progress===1).length
 const words=db.words.filter(x=>x.due<=Date.now()).length
 if(!latest&&!words&&!count&&!db.clips.length)return ''
 const next=latest||picks.find(x=>!x.progress)||picks[0]||items[0]
 const stats=[count?`已读 ${count} 篇`:'',db.clips.length?`摘录 ${db.clips.length} 句`:''].filter(Boolean).join(' · ')
 return `<section class=coach><div><small>${latest?'上次读至第 '+((db.read[next.i].pos||0)+1)+' 段':'继续阅读'}${stats?' · '+stats:''}</small><h3>${E(next.t)}</h3></div>
 <div class=flex><button class=primary onclick="read(${next.i})">继续阅读</button>${Object.keys(db.reflections).length?`<button class=soft onclick="reflectionList()">笔记</button>`:''}${words?`<button class=soft onclick="go(2);begin()">复习生词 (${words})</button>`:''}</div></section>`
}
function reflect(){
 const note=db.reflections[id]||{}
 const labels=['核心主旨','关键论据或转折','待查证之处']
 const guide=guides[id]
 const refs=guide?guide[3].split('|'):a.p.map((_,i)=>anchorAt(i))
 workshop('读后复述',`${labels.map((label,k)=>`<label class=reflect>${label}<textarea rows=2 data-field="${k}">${E(note[k]||'')}</textarea></label>`).join('')}
 <small id=reflectionState></small>
 <details class=checkText><summary>对照全文脉络</summary>
 ${guide?`<p>${E(guide[2])}</p>`:''}
 ${refs.map((r,i)=>`<article>${ref(i)}　${E(r)}${guide?`<p lang=en>${E(anchorAt(i))}</p>`:''}</article>`).join('')}</details>
 <button class=soft onclick="reflectionList()">全部笔记</button>`)
 for(const field of dlg.querySelectorAll('[data-field]'))field.oninput=()=>{
 note[field.dataset.field]=field.value;note.time=Date.now()
 if([0,1,2].some(i=>note[i]?.trim()))db.reflections[id]=note
 else delete db.reflections[id]
 $('#reflectionState').textContent=save()?'已保存':'空间不足，请复制笔记'
 }
}
function reflectionList(){
 const entries=Object.entries(db.reflections).sort((a,b)=>b[1].time-a[1].time)
 workshop('阅读笔记',`<div class="flex"><button class=soft onclick="notebook()">我的佳句 · ${db.clips.length}</button><button class=soft onclick="progressReport()">练习报告</button></div>${entries.map(([i,n])=>`<article><h3>${E(get(+i).t)}</h3>${['主旨','依据','疑问'].map((t,k)=>n[k]?`<p><b>${t}</b>　${E(n[k])}</p>`:'').join('')}<button class=primary onclick="dlg.close();read(${+i});reflect()">继续整理</button>　<button onclick="dlg.close();read(${+i})">重读原文</button></article>`).join('')||'<p>在文章里点「读后复述」，记下你理解的主旨、依据和疑问。</p>'}`)
}
function revealZh(button,n){
 const section=button.closest('.block'),zh=section.querySelector('.zh')
 if(zh){zh.remove();button.textContent='看译文'}
 else{section.insertAdjacentHTML('beforeend',`<p class=zh>${E(a.p[n][1])}</p>`);button.textContent='收起译文'}
}
