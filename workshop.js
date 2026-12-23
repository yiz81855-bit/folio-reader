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
function shortIdea(zh,title){
 const parts=zh.replace(/^(然而|不过|因此|例如|事实上|总之|此外)[，, ]*/,'').split(/[。！？；\n]/).map(x=>x.trim()).filter(Boolean)
 const score=(x,i)=>[...new Set(x.match(/[\u4e00-\u9fff]{2}/g)||[])].reduce((n,t)=>n+(title.includes(t)?3:0)+(zh.split(t).length>2?1:0),0)+(/说明|表明|发现|意味着|关键|原因|认为/.test(x)?4:0)+(i===0?2:0)
 const line=parts.map((x,i)=>[x,score(x,i)]).sort((a,b)=>b[1]-a[1])[0]?.[0]||zh
 return line.replace(/（[^）]*）|\([^)]*\)/g,'').replace(/^[^，,]{1,14}(?:研究表明|调查发现|指出)[，,：:]?/,'').trim()||line
}
function outline(){
 const book=(id<3&&Object.hasOwn(briefs,a.url))?briefs[a.url]:null
 const path=book?.path.split(' ').map(s=>[parseInt(s),s.replace(/^\d+/,'')])
 const rows=a.p.map(([en,zh],i)=>{
 const part=path?.filter(x=>x[0]<=i+1).pop()
 const cue=en.match(/^(however|in contrast|although|nevertheless|yet|but|instead|for example|for instance|because|as a result|therefore|thus|overall|in conclusion|first|second|finally|in addition|moreover)\b/i)?.[0]
 const role=cue?(/^(because|as a result|therefore|thus)$/i.test(cue)?'交代因果':/^for /i.test(cue)?'举例说明':/overall|conclusion/i.test(cue)?'归纳':/first|second|finally|addition|moreover/i.test(cue)?'递进补充':'转折或让步'):i===0?'引入':i===a.p.length-1?'收束':'展开'
 const tag=book?.roles?.[i]||guides[id]?.[3]?.split('|')[i]||part?.[1]||role
 return `<article id="idea${i+1}">${ref(i)} <small>${E(tag)}${cue?' · '+E(cue)+' / '+role:''}</small>
 <h3>${E(book?.rows[i]||(zh?shortIdea(zh,a.z||''):'此段未附中文译文，可对照原文自行概括'))}</h3>
 <details><summary>原文与译文</summary><p lang=en>${E(en)}</p>${E(zh||'')}</details>
 <button onclick="sentences(${i})">选句仿写 →</button></article>`
 })
 const route=path?path.map(([n,label],k)=>{const end=(path[k+1]?.[0]||a.p.length+1)-1;return `<button onclick="document.getElementById('idea${n}').scrollIntoView({block:'start'})">${n}${end>n?'–'+end:''}　${E(label)}</button>`}).join(' → '):''
 workshop('段落大意与逻辑',`<div class=ideas><h3>${E(book?.title||a.z||a.t)}</h3>${book?.logic?`<p>${E(book.logic)}</p><small>根据英文原文自动分析 · 请结合原文核对</small>`:''}${route?`<div class=route>${route}</div>`:'<small>有译文的段落按中文译文自动摘编，逻辑提示供参考。</small>'}${rows.join('')}</div>`)
}
function stance(){
 const guide=guides[id]
 const signals=[
 [/\b(may|might|could|perhaps|uncertain|potentially|suggests?|appears?|likely)\b/i,'审慎推断'],
 [/\b(should|must|need to|essential|crucial|recommend|we propose)\b/i,'主张与建议'],
 [/\b(promising|effective|beneficial|valuable|thankfully|welcome)\b/i,'正面评价'],
 [/\b(concern|unfortunately|disheartening|problematic|fail(?:s|ed)?|limitations?|harmful)\b/i,'保留或批评']
 ]
 const hits=[]
 a.p.forEach((_,i)=>linesOf(i).forEach(s=>{
 const reported=/[“”"]|\b(said|says|argued|according to|told|respondents|participants reported|she believes|he believes)\b/i.test(s)
 for(const [r,label] of signals){
 const m=r.exec(s);if(!m)continue
 const neg=/\b(not|no|never|hardly|unlikely|without)\b/i.test(s.slice(0,m.index))
 const tag=reported?'引述观点':neg?'含否定修饰':label
 hits.push(`<article>${ref(i)} <b>${tag}</b><p lang=en>${E(s.slice(0,m.index))}<mark>${E(m[0])}</mark>${E(s.slice(m.index+m[0].length))}</p></article>`);break
 }
 }))
 workshop('作者立场',(guide?`<h3>${guide[1]}</h3><p>${guide[2]}</p>${ref(guide[0]-1)}<p lang=en>${E(a.p[guide[0]-1][0])}</p>`:'')+(hits.join('')||'<p>文中以客观陈述为主，未见明显情感倾向词。</p>'))
}
frames.unshift(
 [/\bnot only\b.*\bbut\b/i,'递进','[主语] not only [动作一] but also [动作二].'],
 [/\b(despite|in spite of)\b/i,'名词让步','Despite [困难], [完整主句].'],
 [/\b(the more|the less)\b.*,\s*the (more|less|better|greater|harder)/i,'联动变化','The more [变化一], the more [变化二].'],
 [/\b(unless|provided that|as long as|if)\b/i,'条件推演','If [条件], [可能结果].'],
 [/\b(compared (with|to)|in contrast to|unlike)\b/i,'同类比较','Compared with [对象 A], [对象 B] [差异].'],
 [/\b(lead[s]? to|result[s]? in|contribute[s]? to)\b/i,'结果链条','[因素] can lead to [结果].'],
 [/\b(one of the|among the)\b/i,'限定范围','One of the most [形容词] [复数名词] is [具体对象].'],
 [/\b(in other words|that is to say)\b/i,'换言解释','[抽象判断]. In other words, [具体解释].'])
const drills=[
 ['让步','虽然网络课程便宜，但它们仍需要学生自律。','Although online courses are affordable, they still require self-discipline.','Although 引出让步从句，主句前无需再加 but。'],
 ['对比取舍','大学应奖励好奇心，而非死记硬背。','Universities should reward curiosity rather than rote learning.','让 rather than 两侧保持相同的语法形式。'],
 ['并列对比','有些人喜欢独自学习，另一些人则需要讨论。','While some people prefer to study alone, others need discussion.','对比同一个维度。原文中的 while 也可能表示时间。'],
 ['转折','图书馆延长了开放时间，然而座位仍然紧缺。','The library extended its hours. However, seats are still scarce.','However 后加逗号。两个独立分句不要只用逗号连接。'],
 ['因果','租金上涨，因此许多学生搬到了更远的地方。','Rents rose. As a result, many students moved farther away.','先确认因果方向。只有相关性时可以换成 may help explain。'],
 ['目的','老师把讲义传上网，以便缺席的学生补课。','Teachers post their notes online so that absent students can catch up.','目的从句要写清受益者，常配 can 或 could。'],
 ['引述证据','调查表明，学生重视及时的反馈。','The survey suggests that students value timely feedback.','写明证据来源。suggests 比 proves 更审慎。'],
 ['谨慎推断','频繁的提醒可能会分散备考学生的注意力。','Frequent alerts may distract students preparing for exams.','情态动词后用原形，避免把可能性写成定论。'],
 ['提出建议','为减少浪费，食堂有必要提供小份饭菜。','It is essential to offer smaller portions in order to reduce food waste.','把行动写具体，再交代它要解决的问题。'],
 ['举例','社区可以鼓励阅读，例如在车站设置共享书架。','Communities can promote reading. For example, they can install bookshelves at bus stops.','例子要直接支持前句。For example 后可接完整句。'],
 ['陈述与拓展','补充时间和对象，写出社区图书馆周末为儿童提供免费课程。','The local library offers free classes for children on weekends.','先写谁做了什么，再添加对象和时间，避免堆叠修饰。'],
 ['递进','公共交通既能省钱，也能减少拥堵。','Public transport not only saves money but also reduces congestion.','两个谓语保持平行，注意第三人称单数。'],
 ['名词让步','尽管经费有限，学校仍保留了音乐课。','Despite limited funding, the school kept its music classes.','Despite 后接名词或动名词，不能直接接完整句。'],
 ['联动变化','练习越多，写作就越自然。','The more you practise, the more naturally you write.','两个比较部分都保留 the，后半句用副词修饰动作。'],
 ['条件推演','如果公交车更可靠，更多人可能愿意不开车。','If buses become more reliable, more people may leave their cars at home.','真实条件句通常用一般现在时表达未来条件。'],
 ['同类比较','与汽油车相比，电动汽车通常更安静。','Compared with petrol cars, electric cars are generally quieter.','比较对象必须同类，主句主语要能与前项直接对照。'],
 ['结果链条','模糊的说明可能导致不必要的错误。','Unclear instructions can lead to avoidable mistakes.','这里的 to 是介词，后面接名词或动名词。'],
 ['限定范围','有效复习的方法之一是向别人解释概念。','One of the most effective revision strategies is to explain concepts to others.','one of 后用复数名词，谓语与 one 一致。'],
 ['换言解释','服务存在数字门槛，换句话说，没有智能手机就不能预约。','Access depends on technology. In other words, people without smartphones cannot book an appointment.','第二句要把前句说具体，不能突然引入无关观点。']
]
function exercise(f){
 const [,prompt,model,tip]=drills.find(([label])=>f[1].startsWith(label))
 return `<div class=exercise><b>${E(f[1])}</b><div>${E(f[2])}</div><small>${E(tip)}</small><h4>换个话题试写</h4>${E(prompt)}<details><summary>查看参考仿句</summary><p lang=en>${E(model)}</p></details></div>`
}
function sentences(i,more=false){
 const choices=(i===undefined?a.p.map((_,n)=>n):[i]).flatMap(n=>linesOf(n).map((s,k)=>({s,k,n,f:frameFor(s)})))
 if(i===undefined){
 const used=new Set(),score=x=>(x.f[0]?0:12)+Math.abs(22-x.s.split(/\s+/).length)
 choices.sort((a,b)=>score(a)-score(b))
 for(const x of choices){x.repeat=used.has(x.f[1]);used.add(x.f[1])}
 choices.sort((x,y)=>Number(x.repeat)-Number(y.repeat))
 }
 const list=more||i!==undefined?choices:choices.slice(0,8)
 workshop(i===undefined?'写作佳句':'段落选句',`<button class=soft onclick="notebook()">我的摘录 · ${db.clips.length}</button>${list.map(({s,k,n,f})=>`<article>${ref(n)} <b>${f[1]}</b><p lang=en>${E(s)}</p><small>${E(f[2])}</small><button class=primary onclick="clipLine(${n},${k})">${db.clips.some(c=>c.id===id&&c.s===s&&c.n===n)?'继续仿写':'摘录并仿写'}</button></article>`).join('')}${list.length<choices.length?`<button class=soft onclick="sentences(undefined,true)">查看全部 ${choices.length} 句</button>`:''}`)
}
function clipLine(n,k){
 const s=linesOf(n)[k]
 let i=db.clips.findIndex(c=>c.id===id&&c.n===n&&c.s===s)
 if(i<0){i=db.clips.push({id,n,s,draft:''})-1;if(!save()){db.clips.pop();return}}
 editClip(i)
}
function editClip(i){
 const c=db.clips[i],f=frameFor(c.s)
 workshop('仿写',`<small>${E(get(c.id).t)} · 第 ${c.n+1} 段</small><p lang=en>${E(c.s)}</p>${exercise(f)}<textarea id=draft rows=5 placeholder="写下你的仿句…" lang=en>${E(c.draft)}</textarea><small id=draftState></small><div class=flex><button class=primary onclick="notebook()">摘录集</button><button onclick="openSource(${i})">回原文</button><button class=right onclick="removeClip(${i})">删除</button></div>`)
 $('#draft').oninput=e=>{c.draft=e.target.value;$('#draftState').textContent=save()?'已保存 · '+(c.draft.match(/[a-z]+/gi)||[]).length+' 词':'保存失败，请复制草稿'}
}
function removeClip(i){if(confirm('删除摘录及对应仿写？')){db.clips.splice(i,1);save();notebook()}}
function openSource(i){const c=db.clips[i];dlg.close();stopAudio();read(c.id,()=>jumpPara(c.n))}
function notebook(){
 workshop('我的摘录',db.clips.length?`<button class=soft onclick="exportClips()">导出 Markdown</button>`+db.clips.map((c,i)=>`<article><small>${E(get(c.id).t)} · 第 ${c.n+1} 段</small><p lang=en>${E(c.s)}</p><p>${E(c.draft||'尚未仿写')}</p><div class=flex><button class=primary onclick="editClip(${i})">继续仿写</button><button onclick="openSource(${i})">返回原段</button></div></article>`).reverse().join(''):'<p>打开文章，点「写作佳句」或段落旁的「摘句」开始。</p>')
}
function exportClips(){
 const body=db.clips.map(c=>`## ${get(c.id).t} · 第 ${c.n+1} 段\n\n${get(c.id).url||'个人导入'}\n\n> ${c.s}\n\n${frameFor(c.s)[2]}\n\n仿写：${c.draft}`).join('\n\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([body],{type:'text/markdown;charset=utf-8'}));link.download='options-写作摘录.md';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
