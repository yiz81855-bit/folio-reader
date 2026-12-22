db.clips??=[]
const frames=[
 [/\b(although|even though)\b/i,'让步','Although [已有认识], [仍然存在的问题].'],
 [/\brather than\b/i,'对比取舍','[主语] [动作] [选择 A] rather than [平行的选择 B].'],
 [/\b(while|whereas)\b/i,'并列对比 · 注意 while 也可表示时间','While [情况 A], [情况 B].'],
 [/\b(however|yet|but|nevertheless)\b/i,'转折','[已有进展]. However, [局限或例外].'],
 [/\b(because|due to|as a result|therefore|thus)\b/i,'因果','[原因]. As a result, [结果].'],
 [/\b(so that|in order to)\b/i,'目的','[主语] [动作] so that [目标].'],
 [/\b(suggests?|indicates?|shows?|reveals?)\b/i,'引述证据','The evidence suggests that [结论].'],
 [/\b(may|might|could|perhaps|potentially)\b/i,'谨慎推断','[因素] may contribute to [结果] under [条件].'],
 [/\b(should|must|need to|crucial|essential)\b/i,'提出建议','It is essential to [行动] in order to [目标].'],
 [/\b(for instance|for example|such as)\b/i,'举例','[观点]. For example, [具体案例].']
]
function linesOf(i){
 return (segmenter?Array.from(segmenter.segment(a.p[i][0]),x=>x.segment):a.p[i][0].split(/(?<=[.!?])\s+/)).map(s=>s.trim()).filter(Boolean)
}
function frameFor(s){return frames.find(([r])=>r.test(s))||[null,'陈述与拓展','[主语] [核心动作或判断] [补充范围或条件].']}
function anchorAt(i){
 const lines=linesOf(i),terms=s=>new Set((s.match(/[a-z]{5,}/gi)||[]).map(lemma))
 const subject=terms(a.t),body=new Map();for(const line of lines)for(const w of terms(line))body.set(w,(body.get(w)||0)+1)
 const score=s=>[...terms(s)].filter(w=>subject.has(w)).length*2+Math.min(5,[...terms(s)].filter(w=>body.get(w)>1).length)+(lines[0]===s?2:0)+(/\b(overall|in conclusion|findings|however|therefore)\b/i.test(s)?3:0)
 return lines.sort((x,y)=>score(y)-score(x))[0]||''
}
function jumpPara(i){dlg.close();document.getElementById('p'+i)?.scrollIntoView({block:'center'})}
function workshop(title,body){
 modal(title,`<div class=seminar>${body}</div>`);dlg.scrollTop=0
}
function ref(i){return `<button class=soft onclick="jumpPara(${i})">第 ${i+1} 段 ↗</button>`}
function outline(){
 const labels=guides[id]?.[3].split('|')
 const stages=[]
 const rows=a.p.map(([en],i)=>{
 const head=anchorAt(i),link=en.match(/\b(however|in contrast|although|nevertheless|yet|but|instead|for example|for instance|because|as a result|therefore|thus|overall|in conclusion)\b/i)?.[0]
 const role=link?frameFor(link)[0]?frameFor(link)[1]:'归纳':/\b(survey|methods|conducted|randomized|interviews)\b/i.test(en)?'研究方法':/\b(results|found|findings|showed)\b/i.test(en)?'研究发现':i===0?'引入':i===a.p.length-1?'收束':'展开'
 const stage=labels?.[i]||role;stages.push(stage)
 const result=`<article>${ref(i)} <b>${E(stage)}</b>${link?`<small>${E(link)} · ${role}</small>`:''}<p lang=en>${E(head)}</p><button onclick="sentences(${i})">选句仿写 →</button></article>`
 return result
 })
 workshop('段落主旨与逻辑',`<small>${labels?'中文导读 · 英文关键句由本机选取':'自动提取关键句与衔接线索，请结合上下文判断'}</small><div class=route>${stages.filter((x,i,arr)=>x!==arr[i-1]).map(E).join(' → ')}</div>${rows.join('')}`)
}
function stance(){
 const guide=guides[id]
 const signals=[
 [/\b(may|might|could|perhaps|uncertain|potentially|suggests?|appears?|likely)\b/i,'谨慎推断','这类词可能给结论留出余地，注意区分可能性与确定事实。'],
 [/\b(should|must|need to|essential|crucial|recommend|we propose)\b/i,'主张或建议','确认谁提出要求、行动对象是谁。'],
 [/\b(promising|effective|beneficial|valuable|thankfully|welcome)\b/i,'积极评价','确认肯定的是哪项具体成果。'],
 [/\b(concern|unfortunately|disheartening|problematic|fail(?:s|ed)?|limitations?|harmful)\b/i,'担忧或保留','留意批评的对象与范围。']
 ]
 const hits=[]
 a.p.forEach((_,i)=>linesOf(i).forEach(s=>{
 const reported=/[“”"]|\b(said|says|argued|according to|told|respondents|participants reported|she believes|he believes)\b/i.test(s)
 for(const [r,label,why] of signals){
 const m=r.exec(s);if(!m)continue
 const neg=/\b(not|no|never|hardly|unlikely|without)\b/i.test(s.slice(0,m.index))
 const tag=reported?'引语或转述 · 核对说话人':neg?'可能有否定修饰':label
 hits.push(`<article>${ref(i)} <b>${tag}</b><p lang=en>${E(s.slice(0,m.index))}<mark>${E(m[0])}</mark>${E(s.slice(m.index+m[0].length))}</p><small>${reported?'转述内容不能直接代表作者立场。':neg?'先确认否定范围，再判断倾向。':why}</small></article>`);break
 }
 }))
 workshop('作者观点与态度',(guide?`<h3>${guide[1]}</h3><p>${guide[2]}</p>${ref(guide[0]-1)}<p lang=en>${E(a.p[guide[0]-1][0])}</p>`:'')+`<small>语气线索 · 自动匹配，需结合上下文辨认立场。</small>${hits.join('')||'<p>未找到明确语气词，仅凭这些文字难以判断作者态度。</p>'}`)
}
function sentences(i){
 const choices=(i===undefined?a.p.map((_,n)=>n):[i]).flatMap(n=>linesOf(n).map((s,k)=>({s,k,n,f:frameFor(s)})))
 if(i===undefined)choices.sort((x,y)=>Number(!!y.f[0])-Number(!!x.f[0])||Math.abs(22-x.s.split(' ').length)-Math.abs(22-y.s.split(' ').length)).splice(6)
 workshop(i===undefined?'写作佳句':'段落选句',`<button class=soft onclick="notebook()">我的摘录 · ${db.clips.length}</button>${choices.map(({s,k,n,f})=>`<article>${ref(n)} <b>${f[1]}</b><p lang=en>${E(s)}</p><small>${E(f[2])}</small><button class=primary onclick="clipLine(${n},${k})">${db.clips.some(c=>c.id===id&&c.s===s&&c.n===n)?'继续仿写':'摘录并仿写'}</button></article>`).join('')}`)
}
function clipLine(n,k){
 const s=linesOf(n)[k]
 let i=db.clips.findIndex(c=>c.id===id&&c.n===n&&c.s===s)
 if(i<0){i=db.clips.push({id,n,s,draft:''})-1;if(!save()){db.clips.pop();return}}
 editClip(i)
}
function editClip(i){
 const c=db.clips[i],f=frameFor(c.s)
 workshop('仿写练习',`<small>${E(get(c.id).t)} · 第 ${c.n+1} 段</small><p lang=en>${E(c.s)}</p><div class=route>${f[1]} · 参考句式<br>${E(f[2])}</div><label>换一个话题，保留原句的逻辑关系<textarea id=draft rows=5 placeholder="在此写下英文仿句…" lang=en>${E(c.draft)}</textarea></label><small id=draftState>已保存在此浏览器</small><div class=flex><button class=primary onclick="notebook()">我的摘录</button><button onclick="openSource(${i})">返回原段</button><button class=right onclick="removeClip(${i})">删除摘录</button></div>`)
 $('#draft').oninput=e=>{c.draft=e.target.value;$('#draftState').textContent=save()?'已保存 · '+(c.draft.match(/[a-z]+/gi)||[]).length+' 词':'保存失败，请复制草稿'}
}
function removeClip(i){if(confirm('删除摘录及对应仿写？')){db.clips.splice(i,1);save();notebook()}}
function openSource(i){const c=db.clips[i];dlg.close();stopAudio();read(c.id);jumpPara(c.n)}
function notebook(){
 workshop('我的摘录',db.clips.length?`<button class=soft onclick="exportClips()">导出 Markdown</button>`+db.clips.map((c,i)=>`<article><small>${E(get(c.id).t)} · 第 ${c.n+1} 段</small><p lang=en>${E(c.s)}</p><p>${E(c.draft||'尚未仿写')}</p><div class=flex><button class=primary onclick="editClip(${i})">继续仿写</button><button onclick="openSource(${i})">返回原段</button></div></article>`).reverse().join(''):'<p>打开文章，点「写作佳句」或段落旁的「摘句」开始。</p>')
}
function exportClips(){
 const body=db.clips.map(c=>`## ${get(c.id).t} · 第 ${c.n+1} 段\n\n${get(c.id).url||'个人导入'}\n\n> ${c.s}\n\n${frameFor(c.s)[2]}\n\n仿写：${c.draft}`).join('\n\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([body],{type:'text/markdown;charset=utf-8'}));link.download='Folio-写作摘录.md';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}

