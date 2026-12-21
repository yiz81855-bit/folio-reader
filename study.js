const senseRules=[
 [
  "issued a call",
  "issue",
  "问题；期号",
  "发出呼吁",
  "made an appeal"
 ],
 [
  "issues? a statement",
  "issue",
  "问题；期号",
  "发表声明",
  "release a statement"
 ],
 [
  "(?:address|addresses|addressed|addressing) (?:the |a |an |these |this )?(?:issues?|problems?|challenges?|concerns?|inequality|gaps?|needs?|risks?)",
  "address",
  "地址",
  "着手处理、应对",
  "tackle / deal with"
 ],
 [
  "(?:address|addresses|addressed|addressing) (?:an |the )?(?:audience|crowd|assembly)",
  "address",
  "地址",
  "向……发表讲话",
  "speak to"
 ],
 [
  "(?:raise|raises|raised|raising) (?:a |an |related |serious |public )*(?:concerns?|questions?|issues?|doubts?)",
  "raise",
  "举起",
  "提出问题或引发担忧",
  "bring up / give rise to"
 ],
 [
  "(?:raise|raises|raised|raising) (?:funds|money)",
  "raise",
  "抬起",
  "筹集资金",
  "collect funds"
 ],
 [
  "(?:was|were|been) raised by",
  "raise",
  "举起",
  "由……抚养长大（人物语境）；也可指问题由某人提出",
  "be brought up by（抚养义）"
 ],
 [
  "(?:bear|bears|bore|bearing) the brunt of",
  "bear",
  "熊",
  "首当其冲，承受主要冲击",
  "suffer the worst effects of"
 ],
 [
  "(?:bear|bears|bearing|bore) in mind",
  "bear",
  "熊",
  "牢记，考虑到",
  "keep in mind"
 ],
 [
  "(?:account|accounts|accounted|accounting) for",
  "account",
  "账户",
  "占比或解释原因，根据后面的数量或现象判断",
  "make up / explain"
 ],
 [
  "take into account",
  "account",
  "账户",
  "考虑到",
  "take into consideration"
 ],
 [
  "(?:be |is |are |was |were )subject to",
  "subject",
  "学科",
  "受……约束或可能遭受……",
  "be governed by / be liable to"
 ],
 [
  "(?:face|faces|facing|faced) (?:violence|issues|challenges|pressure|difficulties|criticism)",
  "face",
  "脸",
  "面临，面对",
  "confront"
 ],
 [
  "(?:power|hydropower|nuclear|manufacturing) plants?",
  "plant",
  "植物",
  "发电站或工厂（按前置修饰语判断）",
  "generating stations / factories"
 ],
 [
  "(?:stories|events|topics|news) (?:we |they |he |she )?covered",
  "cover",
  "覆盖",
  "报道，涉及",
  "reported on"
 ],
 [
  "(?:cover|covers|covered|covering) (?:the )?(?:costs?|expenses?)",
  "cover",
  "覆盖",
  "足以支付",
  "pay for"
 ],
 [
  "(?:protective|voluntary|preventive|effective|other|new|strict|urgent|additional|safety) measures",
  "measure",
  "测量",
  "措施，办法",
  "steps / actions"
 ],
 [
  "(?:take|takes|taking|took) measures",
  "measure",
  "测量",
  "采取措施",
  "take steps"
 ],
 [
  "(?:pose|poses|posed|posing) (?:a |an )?(?:serious |major )?(?:risk|threat|challenge)",
  "pose",
  "摆姿势",
  "构成威胁或带来挑战",
  "present"
 ],
 [
  "(?:draw|draws|drew|drawing) (?:a |an )?(?:important |clear )?distinction",
  "draw",
  "画画",
  "作出区分",
  "make a distinction"
 ],
 [
  "(?:draw|draws|drew|drawing) attention to",
  "draw",
  "画画",
  "使人注意到",
  "direct attention to"
 ],
 [
  "(?:legal|court) challenges?",
  "challenge",
  "挑战，难题",
  "法律质疑或诉讼",
  "legal objections"
 ],
 [
  "champions? of",
  "champion",
  "冠军",
  "……的拥护者",
  "supporters of"
 ],
 [
  "(?:a |the )?proper administration of",
  "administration",
  "行政部门",
  "妥善管理",
  "sound management of"
 ],
 [
  "throw (?:some )?light on",
  "light",
  "光线",
  "帮助阐明",
  "shed light on"
 ],
 [
  "(?:have|has|had) (?:any |a |no )?bearing on",
  "bearing",
  "轴承；姿态",
  "与……相关，注意 no 表否定",
  "be relevant to（肯定义）"
 ],
 [
  "(?:lead|leads|leading|led) to",
  "lead",
  "带领",
  "导致，引起",
  "result in / give rise to"
 ],
 [
  "(?:result|results|resulted|resulting) in",
  "result",
  "结果",
  "导致，后接结果",
  "lead to"
 ],
 [
  "(?:result|results|resulted|resulting) from",
  "result",
  "结果",
  "由……产生，后接原因",
  "stem from"
 ],
 [
  "in terms of",
  "term",
  "学期",
  "就……而言",
  "with respect to"
 ],
 [
  "in the wake of",
  "wake",
  "醒来",
  "紧随……之后，常含因果关系",
  "following"
 ],
 [
  "in the face of",
  "face",
  "脸",
  "面对……",
  "when confronted with"
 ],
 [
  "(?:provide|provides|provided|providing) access to",
  "access",
  "入口",
  "提供获取……的机会",
  "make available"
 ],
 [
  "(?:is|are|was|were) likely to",
  "likely",
  "",
  "很可能",
  "be expected to"
 ],
 [
  "play(?:s|ed)? (?:a |an )?(?:important |key |vital |crucial )?role in",
  "role",
  "",
  "在……中发挥作用",
  "contribute to"
 ],
 [
  "according to",
  "according",
  "",
  "据……所述，引出来源",
  "as reported by（引述时）"
 ],
 [
  "in order to",
  "order",
  "",
  "为了，表目的",
  "so as to"
 ],
 [
  "as a result",
  "result",
  "",
  "因此，表结果",
  "consequently"
 ],
 [
  "for example",
  "example",
  "",
  "例如，举例说明",
  "for instance"
 ],
 [
  "for instance",
  "instance",
  "",
  "例如",
  "for example"
 ],
 [
  "rather than",
  "rather",
  "",
  "而非，表示取舍",
  "instead of（注意后接形式）"
 ],
 [
  "instead of",
  "instead",
  "",
  "代替，而非",
  "in place of"
 ],
 [
  "as well as",
  "well",
  "",
  "以及，也",
  "in addition to"
 ],
 [
  "in particular",
  "particular",
  "",
  "尤其，特别",
  "especially"
 ],
 [
  "in addition to",
  "addition",
  "",
  "除……之外还",
  "besides"
 ],
 [
  "due to",
  "due",
  "",
  "由于",
  "because of"
 ],
 [
  "at least",
  "least",
  "",
  "至少",
  "no less than（数量）"
 ],
 [
  "more than",
  "more",
  "",
  "超过（数量语境）",
  "over"
 ],
 [
  "in contrast",
  "contrast",
  "",
  "相比之下",
  "by contrast"
 ],
 [
  "in response to",
  "response",
  "",
  "作为对……的回应",
  "in reaction to"
 ],
 [
  "particularly",
  "particularly",
  "",
  "尤其，特别",
  "especially"
 ],
 [
  "however,",
  "however",
  "",
  "然而，引出转折",
  "nevertheless"
 ],
 [
  "although",
  "although",
  "",
  "尽管，后接从句",
  "though / even though"
 ],
 [
  "despite",
  "despite",
  "",
  "尽管，通常后接名词或动名词",
  "in spite of"
 ],
 [
  "ensure that",
  "ensure",
  "",
  "确保",
  "make sure that"
 ],
 [
  "indicate whether",
  "indicate",
  "",
  "表明是否",
  "show whether"
 ],
 [
  "important milestones",
  "important",
  "",
  "重要里程碑",
  "significant milestones"
 ],
 [
  "impact of",
  "impact",
  "",
  "……的影响",
  "effect of"
 ],
 [
  "such as",
  "such",
  "",
  "例如，引出例子",
  "including"
 ],
 [
  "based on",
  "base",
  "",
  "以……为依据",
  "grounded in"
 ],
 [
  "threatens?",
  "threaten",
  "",
  "威胁，危及（作动词时）",
  "endanger"
 ]
].map(([pat,...args])=>[new RegExp("\\b(?:"+pat+")"+(pat.endsWith(",")?"":"\\b"),"gi"),...args])

db.mastery??={}
const wordPattern=/[a-z]+(?:['’][a-z]+)*/gi
const cleanWord=w=>w.toLowerCase().replaceAll('’',"'").replace(/'s$/,'')
function lemma(w){
 let word=cleanWord(w)
 return Object.hasOwn(exam,word)&&typeof exam[word]==='string'?exam[word]:word
}
function flags(w){const k=lemma(w);return Object.hasOwn(exam,k)?exam[k]:0}
function labels(w){let bits=flags(w);return (bits&1?'<b class=c6>六级</b>':'')+(bits&2?'<b class=ky>考研</b>':'')}
const cacheStats=new WeakMap()
function vocab(x){
 if(cacheStats.has(x.p))return cacheStats.get(x.p)
 let counts=new Map(),n=0
 for(let [en] of x.p)for(let m of en.matchAll(wordPattern)){
  const k=lemma(m[0]);counts.set(k,(counts.get(k)||0)+1);n++
 }
 const words=[...counts].sort((a,b)=>b[1]-a[1])
 const result={words,n}
 cacheStats.set(x.p,result);return result
}
function summary(x){
 let {n,words}=vocab(x),yes=0,no=0
 for(let [w,count] of words){
 if(db.mastery[w]===1)yes+=count
 if(db.mastery[w]===-1)no+=count
 }
 return {yes,no,n,rate:yes+no?((yes<n?Math.min(99.9,100*yes/n):100).toFixed(1)+'%'):'待标记'}
}
function coverage(x){let d=summary(x);return `已知覆盖 ${d.rate}`}
function setWord(k,value){
 if(db.mastery[k]===value)delete db.mastery[k];else db.mastery[k]=value
 save()
 if($('#vStat'))$('#vStat').textContent=coverage(a)
 document.querySelectorAll('.examMark').forEach(el=>el.classList.toggle('familiar',db.mastery[lemma(el.textContent)]===1))
}
function choice(k){
 return [1,-1].map((v,i)=>`<button data-score="${v}" aria-pressed="${db.mastery[k]===v}">${i?'不熟':'认识'}</button>`).join('')
}
function examBar(){
 return `<div class="examBar flex"><button onclick="showWords()" id=vStat>${coverage(a)}</button><select aria-label="词汇标注" onchange="formatChange('examMode',this.value)">${[['','原文标注'],['1','六级词'],['2','考研词'],['3','六级 + 考研'],['4','熟词僻义与替换']].map(([k,t])=>`<option value="${k}" ${(db.examMode||'')===k?'selected':''}>${t}</option>`).join('')}</select><button onclick="senseList()">词义与替换</button>${db.examMode==="3"?`<small><span class="examMark mark1">六级</span>　<span class="examMark mark2">考研</span>　<span class="examMark mark3">共有</span></small>`:""}</div>`
}
function studyMarkup(s){
 let mode=Number(db.examMode)
 if(!mode)return marked(s)
 if(mode===4){
 let out='',pos=0
 for(let item of matches(s)){
 out+=E(s.slice(pos,item.start))+`<span class="examMark special">${E(item.raw)}</span>`
 pos=item.end
 }
 return out+E(s.slice(pos))
 }
 let pos=0,out=''
 for(let m of s.matchAll(wordPattern)){
 const w=m[0],k=lemma(w),bits=flags(w)
 if(!(mode&bits))continue
 out+=E(s.slice(pos,m.index))+`<span title="${bits&1?'六级 ':''}${bits&2?'考研':''}" class="examMark mark${bits} ${db.mastery[k]===1?'familiar':''}">${E(w)}</span>`
 pos=m.index+w.length
 }
 return out+E(s.slice(pos))
}
function showWords(){
 const {words,n}=vocab(a)
 modal('个人词汇覆盖率',`<section id=statBox></section><div class="flex wordFilters"><select id=scope aria-label="词表筛选"><option value=0>全部 ${words.length}</option><option value=1>六级 ${words.filter(([w])=>flags(w)&1).length}</option><option value=2>考研 ${words.filter(([w])=>flags(w)&2).length}</option><option value=3>两者共有</option></select><select id=stateFilter aria-label="掌握情况"><option value=all>全部状态</option><option value=0>未标记</option><option value=-1>不熟</option><option value=1>认识</option></select><input id=termQuery placeholder="搜原形"></div><div id=wordRows></div><small>按全文英文词次计算，含重复词和专名。仅计主动标为认识的词，未标记单列。识别到的变形按原形合并，跨文章生效。再点已选项可撤销。</small><small>六级、考研为 ECDICT 备考参考，未命中不代表超纲。</small>`)
 dlg.classList.add('wordPanel')
 const stats=()=>{let {rate,yes,no}=summary(a)
 $('#statBox').innerHTML=`<h3>${rate}</h3>共 ${n} 词次 · 已知 ${yes} · 不熟 ${no} · 未标记 ${n-yes-no}<div class=track><i style="width:${yes*100/(n||1)}%"></i><i style="width:${no*100/(n||1)}%"></i></div>`}
 let rows,limit
 function render(reset=true){
 if(reset){limit=50;$('#wordRows').scrollTop=0}
 let f=+$('#scope').value,v=$('#stateFilter').value,q=$('#termQuery').value.trim().toLowerCase()
 rows=words.filter(([k])=>(flags(k)&f)===f&&(v==='all'||+v===(db.mastery[k]||0))&&k.includes(q))
 $('#wordRows').innerHTML=rows.slice(0,limit).map(([k,count],i)=>`<div class="flex wordRow" data-index="${i}"><span>${E(k)} <small>×${count} ${labels(k)}</small></span><div class=choices>${choice(k)}</div></div>`).join('')||'<p>暂无匹配词汇</p>'
 if(rows.length>limit)$('#wordRows').insertAdjacentHTML('beforeend','<button id=moreWords class=soft>显示更多</button>')
 stats()
 }
 $('#wordRows').onclick=e=>{
 if(e.target.id==='moreWords'){limit+=50;render(false);return}
 let b=e.target.closest('[data-score]');if(!b)return
 let k=rows[b.closest('.wordRow').dataset.index][0];setWord(k,+b.dataset.score)
 if($('#stateFilter').value==='all'){b.parentElement.innerHTML=choice(k);stats()}else render(false)
 }
 for(let el of dlg.querySelectorAll('select,input'))el.oninput=()=>render()
 render()
}
dlg.addEventListener('close',()=>dlg.classList.remove('wordPanel'))
const matchCache=new Map()
function matches(s){
 if(matchCache.has(s))return matchCache.get(s)
 let result=[]
 for(let [re,key,common,meaning,alt] of senseRules){
 for(let m of s.matchAll(re)){
 let start=m.index,end=start+m[0].length
 if(result.some(v=>v.start<end&&v.end>start))continue
 result.push({start,end,raw:m[0],key,common,meaning,alt})
 }}
 if(matchCache.size>500)matchCache.clear()
 matchCache.set(s,result.sort((a,b)=>a.start-b.start))
 return result
}
function senseBox(item){
 return `<section class=sense><small>${item.common?'熟词僻义 · '+E(item.key)+' 常见义「'+E(item.common)+'」':'同义替换'}</small><strong>${E(item.raw)}</strong>${E(item.meaning)}<br>≈ ${E(item.alt)}</section>`
}
function senseList(){
 const list=new Map()
 a.p.forEach(([s],i)=>matches(s).forEach(t=>{if(!list.has(t.key+t.alt))list.set(t.key+t.alt,{t,i})}))
 modal('词义与替换',`<small>按搭配匹配，需结合语境判断。替换时注意时态、词性与句式。</small>${[...list.values()].map(({t,i})=>senseBox(t)+`<button class=soft onclick="dlg.close();if(db.mode===2)formatChange('mode',1);document.getElementById('p${i}').scrollIntoView()">回到第 ${i+1} 段 ↗</button>`).join('')||'<p>本篇暂未命中已整理的搭配。</p>'}`)
}

