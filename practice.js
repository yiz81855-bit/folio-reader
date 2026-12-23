db.practice??={}
const ABC='ABCD'
function autoPractice(){
 const rows=[],passages=a.p.map(p=>p[0]),seen=new Set()
 const category=[
 [/\b(however|nevertheless|yet|in contrast)\b/i,'Contrast','转折或对比'],
 [/\b(for example|for instance|such as)\b/i,'Illustration','列举实例'],
 [/\b(therefore|consequently|as a result)\b/i,'Consequence','指出结果'],
 [/\b(moreover|furthermore|in addition)\b/i,'Addition','补充信息']
 ]
 const candidates=passages.flatMap((_,i)=>linesOf(i).map(s=>({i,s})))
 for(const {i,s} of candidates){
  const c=category.find(([r])=>r.test(s))
  if(!c)continue
  const cue=s.match(c[0])[0]
  rows.push([i+1,'逻辑','What does “'+cue+'” signal in paragraph '+(i+1)+'?',c[1],...category.filter(x=>x!==c).map(x=>x[1]),cue+' 在这里通常用于'+c[2]+'。对照上下文确认逻辑关系。'])
  seen.add(s);break
 }
 if(passages.length>=4){
  for(const [i,p] of passages.entries()){
   const phrase=(p.match(/[A-Za-z-]+(?: [A-Za-z-]+){2,4}/g)||[]).sort((x,y)=>y.length-x.length).find(k=>passages.filter(t=>t.toLowerCase().includes(k.toLowerCase())).length===1)
   if(!phrase)continue
   const options=['Paragraph '+(i+1),...passages.map((_,j)=>j).filter(j=>j!==i).slice(0,3).map(j=>'Paragraph '+(j+1))]
   rows.push([i+1,'定位','Where does the author mention “'+phrase+'”?',...options,'短语 “'+phrase+'” 只出现在第 '+(i+1)+' 段，可先扫读其中较长的实词。'])
   break
  }
 }
 for(const {i,s} of candidates){
  const f=matches(s).find(t=>t.alt&&!s.toLowerCase().includes(t.alt.toLowerCase()))
  if(!f)continue
  const wrong=[...new Set(senseRules.map(r=>r[4]).filter(t=>t&&t!==f.alt&&!s.toLowerCase().includes(t.toLowerCase())))].slice(0,3)
  if(wrong.length===3){rows.push([i+1,'词义','Which expression is closest to “'+f.raw+'” in paragraph '+(i+1)+'?',f.alt,...wrong,'结合搭配，'+f.raw+' 在这里可理解为「'+f.meaning+'」，近义表达为 '+f.alt+'。']);seen.add(s);break}
 }
 const tokens=[...new Set(passages.join(' ').toLowerCase().match(/[a-z]{5,}/g)||[])]
 // Match a claim to its context without treating other paragraphs as false claims.
 const byParagraph=passages.map((_,i)=>anchorAt(i))
 if(byParagraph.length>=4){
  for(const [i,statement] of byParagraph.entries()){
   if(statement.length<42||statement.length>250||seen.has(statement))continue
   const wrong=byParagraph.filter(t=>t.length>=42&&t.length<=250&&!passages[i].includes(t))
   if(new Set(wrong).size<3)continue
   rows.push([i+1,'段落理解','Which statement appears in paragraph '+(i+1)+'?',statement,...[...new Set(wrong)].slice(0,3),'该段的关键句是 “'+statement+'”。其他三句来自不同段落，注意区分每段讨论的对象。'])
   seen.add(statement);break
  }
 }
 for(const {i,s} of candidates.sort((x,y)=>x.s.length-y.s.length)){
  if(rows.length>=5)break
  if(seen.has(s)||s.length<36)continue
  const target=(s.match(/\b[a-z]{5,}\b/g)||[]).filter(t=>s.toLowerCase().split(t).length===2).sort((x,y)=>y.length-x.length)[0]
  if(!target)continue
  const others=tokens.filter(w=>!s.toLowerCase().includes(w)&&w!==target).sort((x,y)=>Number(y.slice(-2)===target.slice(-2))-Number(x.slice(-2)===target.slice(-2))||Math.abs(x.length-target.length)-Math.abs(y.length-target.length))
  if(others.length<3)continue
  seen.add(s)
  rows.push([i+1,'语境','Which word completes the original sentence? “'+s.replace(target,'____')+'”',target,...others.slice(0,3),'对照第 '+(i+1)+' 段原句，空缺处为 '+target+'。原文：'+s])
 }
 return rows
}
let paper=[],attempt
function startPractice(timed=false){
 paper=manualQuestions[id]||autoPractice()
 if(!paper.length){workshop('阅读理解','<p>可用英文不足，暂时无法生成有原文依据的题目。</p>');return}
 const signature=JSON.stringify(paper).split('').reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0)|0,0)
 attempt=db.practice[id]
 if(!attempt||attempt.signature!==signature){
  attempt=db.practice[id]={signature,answers:[],index:0,missed:[],round:0}
  newRound(false)
 }else if(timed&&attempt.done)newRound(false)
 else displayQuestion()
}
function newRound(retry,custom){
 attempt.flags=[];attempt.retry=retry
 attempt.group=custom|| (retry?[...attempt.missed]:paper.map((_,i)=>i))
 attempt.index=0;attempt.done=false;attempt.round++
 for(const i of attempt.group)attempt.answers[i]=null
 save();displayQuestion()
}
function displayQuestion(){
 const {group,index,answers,done,missed}=attempt,k=group[index],q=paper[k]
 const order=[0,1,2,3]
 let h=attempt.signature+attempt.round*1879+k*271
 for(let i=3;i>0;i--){h=Math.imul(h,1664525)+1013904223|0;const j=(h>>>12)%(i+1);[order[i],order[j]]=[order[j],order[i]]}
 const slots=[0,1,2,3,(attempt.signature>>>5)%4]
 let seedValue=attempt.signature+attempt.round*491
 for(let i=4;i>0;i--){seedValue=Math.imul(seedValue,1664525)+1013904223|0;const j=(seedValue>>>9)%(i+1);[slots[i],slots[j]]=[slots[j],slots[i]]}
 const slot=slots[k]
 const original=order.indexOf(0)
 ;[order[slot],order[original]]=[order[original],order[slot]]
 const count=group.filter(i=>answers[i]!=null).length,score=group.filter(i=>answers[i]===0).length
 const show=(idx)=>done?(answers[idx]===0?'pass':'fail'):answers[idx]!=null?'answered':''
 workshop(done?'答案与解析':'阅读理解',`<div class=practice>
 <div class="flex spread"><small>${manualQuestions[id]?'考研风格 · 自编练习':'自动练习 · 原文匹配'}　${group.length<paper.length?'错题重练':''}</small><strong>${done?'本轮答对 '+score:'已答 '+count} / ${group.length}</strong></div>
 <div class=qsteps>${group.map((n,i)=>`<button class="${show(n)} ${index===i?'current':''}" onclick="attempt.index=${i};save();displayQuestion()">${n+1}${done?(answers[n]===0?' ✓':' ×'):''}</button>`).join('')}</div>
 <small>第 ${k+1} 题 · ${E(q[1])}</small><h3 lang=en>${E(q[2])}</h3>
 ${order.map((n,i)=>`<button class="choice ${done?n===0?'pass':answers[k]===n?'fail':'':answers[k]===n?'answered':''}" aria-pressed="${answers[k]===n}" ${done?'disabled':''} onclick="attempt.answers[${k}]=${n};save();displayQuestion()"><b>${ABC[i]}</b><span>${E(q[n+3])}${done&&n===0?' ✓':done&&answers[k]===n?' ×':''}</span></button>`).join('')}
 ${done?`<div class=route><b>正确答案 ${ABC[order.indexOf(0)]}　你的选择 ${ABC[order.indexOf(answers[k])]}</b><p>${E(q[7])}</p><button class=soft onclick="showProof(${+q[0]-1})">定位原文 · 第 ${q[0]} 段 ↗</button></div>`:''}
 ${!done?`<button class=flag aria-pressed="${!!attempt.flags?.includes(k)}" onclick="toggleFlag(${k})">${attempt.flags?.includes(k)?"✓ 已标记没把握":"○ 没把握，明天再练"}</button>`:db.revisit[id+":"+k]?`<small>已安排复习 · ${new Date(db.revisit[id+":"+k].due).toLocaleString("zh-CN")}</small>`:""}
 <div class="flex spread"><button onclick="dlg.close();resumeButton()">回读原文</button>
 ${index?'<button onclick="attempt.index--;save();displayQuestion()">上一题</button>':''}
 ${index<group.length-1?'<button class=soft onclick="attempt.index++;save();displayQuestion()">下一题</button>':''}
 ${!done&&count===group.length?'<button class=primary onclick="submitPaper()">交卷</button>':!done&&index===group.length-1?'<button class=soft onclick="attempt.index=attempt.group.findIndex(n=>attempt.answers[n]==null);displayQuestion()">补答未选题</button>':''}</div>
 ${done?`<div class="flex qactions"><button class=soft onclick="newRound(false)">整篇重做</button>${missed.length?`<button class=primary onclick="newRound(true)">重练错题 · ${missed.length}</button>`:''}</div>`:''}</div>`)
}
function submitPaper(){
 if(attempt.done||attempt.group.some(i=>attempt.answers[i]==null))return
 attempt.done=true;attempt.index=0
 attempt.missed=[...new Set([...attempt.missed.filter(i=>!attempt.group.includes(i)),...attempt.group.filter(i=>attempt.answers[i]!==0)])]
 attempt.last=Date.now();finishRound()
 save();displayQuestion()
}
function resumeButton(){
 if($("#elapsed"))return
 document.querySelectorAll('.proof').forEach(el=>el.classList.remove('proof'))
 $('#backExam')?.remove()
 $('.reader').insertAdjacentHTML('beforeend',`<button id=backExam class=primary onclick="this.remove();document.querySelector('.proof')?.classList.remove('proof');startPractice()">${attempt.done?'返回解析':'继续答题'}　↗</button>`)
}
function showProof(i){
 dlg.close()
 if(db.mode===2)formatChange('mode',1)
 resumeButton()
 const el=$('#p'+i)
 el.classList.add('proof');el.scrollIntoView({block:'center'})
 if(el.getBoundingClientRect().top<90)scrollBy(0,el.getBoundingClientRect().top-100)
}
function reviewShelf(){
 const rows=Object.entries(db.practice).filter(([i,p])=>get(+i)&&p.group).sort((x,y)=>(y[1].last||0)-(x[1].last||0))
 workshop('阅读练习记录',rows.map(([i,p])=>`<article><h3>${E(get(+i).t)}</h3><small>${p.done?'本轮答对 '+(p.group.length-p.missed.length)+' / '+p.group.length:'答题中'}　·　待重练 ${p.missed.length} 题</small><button class=primary onclick="dlg.close();read(${+i},startPractice)">${p.done?'查看解析':'继续答题'}</button>${p.done&&p.missed.length?`　<button class=soft onclick="dlg.close();read(${+i},()=>{startPractice();newRound(true)})">重练错题</button>`:''}</article>`).join('')||'<p>打开精读文章，选择「阅读理解」开始。</p>')
}
