db.rounds??=[]
db.revisit??={}
let clockStart=0,clockManualPause=false
const durationText=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')
function tickClock(){
 const session=db.timed
 if(!session||!clockStart)return
 const now=Date.now()
 session.ms+=Math.max(0,now-clockStart)
 clockStart=now
 if($('#elapsed'))$('#elapsed').textContent=durationText(session.ms)
}
function pauseClock(){
 if(!clockStart)return
 tickClock();clockStart=0;save()
}
function toggleClock(){
 if(!db.timed)return
 if(clockStart){
  pauseClock();clockManualPause=true
 }else{
  clockStart=Date.now();clockManualPause=false
 }
 if($('#clockBtn'))$('#clockBtn').textContent=clockStart?'暂停':'继续'
 $('.solo')?.classList.toggle('paused',!clockStart)
}
setInterval(()=>{tickClock();if(clockStart&&db.timed&&Date.now()-(db.timed.saved||0)>10000){db.timed.saved=Date.now();save()}},1000)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pauseClock()
 else if($('#elapsed')&&db.timed&&!clockManualPause)clockStart=Date.now()
})
window.addEventListener('pagehide',pauseClock)
function train(n=id){
 if(n===''||n==null)n=id
 const target=get(n)
 if(!target?.p?.length)return
 if(db.timed&&db.timed.id!==n&&!confirm('开始另一篇会覆盖上次未结束的计时。继续吗？'))return
 if(db.timed?.id!==n)db.timed={id:n,ms:0}
 stopAudio();if(focusMode)setFocus(false)
 id=n;a=target;clockManualPause=false
 clockStart=Date.now()
 const words=difficulty(a).total
 main.innerHTML=`<div class=solo><div class="flex spread soloBar"><button class=soft onclick="pauseClock();read(${n})">← 返回</button><div class="flex timerHud"><b id=elapsed>${durationText(db.timed.ms)}</b><small>${words} 词</small><button id=clockBtn onclick="toggleClock()">暂停</button></div><div class=flex><button class=soft onclick="timedQuestions()">答题</button><button class=primary onclick="finishTimedRead()">读完测速</button></div></div><h1>${E(a.t)}</h1>${a.p.map(([s],i)=>`<p lang=en><small>${String(i+1).padStart(2,'0')}</small>${E(s)}</p>`).join('')}<div class="flex spread soloEnd"><span></span><div class=flex><button class=soft onclick="timedQuestions()">阅读小测</button><button class=primary onclick="finishTimedRead()">读完测速</button></div></div></div>`
 requestAnimationFrame(()=>scrollTo(0,db.timed.pos||0));save()
}
function finishTimedRead(){
 tickClock();pauseClock()
 const ms=Math.max(1000,db.timed?.ms||1000),words=difficulty(a).total
 const wpm=Math.round(words*60000/ms)
 const rec=db.read[id]??={time:0,done:[],pos:0,notes:[]}
 rec.done=a.p.map((_,i)=>i);rec.pos=0;rec.time=Date.now();rec.lastWpm=wpm;rec.lastMs=ms
 delete db.timed;save();read(id)
 modal('计时完成',`<div class=wpmCard><div class=wpmBig>${wpm} <small>WPM</small></div><p>${words} 词 · ${durationText(ms)}</p></div><div class="flex spread" style="margin-top:18px"><button class=soft onclick="dlg.close();go(0)">返回书架</button><div class=flex><button class=soft onclick="reflect()">读后复述</button><button class=primary onclick="dlg.close()">双语对照</button></div></div>`)
}
window.addEventListener('scroll',()=>{if($('#elapsed')&&db.timed)db.timed.pos=scrollY},{passive:true})
function timedQuestions(){
 tickClock()

 startPractice(true)
 if(!paper.length){pauseClock();delete db.timed;save();read(id)}
}
function finishRound(){
 const timed=!!$('#elapsed')
 if(timed)pauseClock()
 const now=Date.now()
 const results=attempt.group.map(k=>{
 const right=attempt.answers[k]===0,flag=attempt.flags?.includes(k),key=id+':'+k
 const old=db.revisit[key]
 if(!right||flag)db.revisit[key]={due:now+86400000,step:0,flag:!!flag}
 else if(old&&old.due<=now){
 if(old.step>=2)delete db.revisit[key]
 else db.revisit[key]={due:now+[3,7][old.step]*86400000,step:old.step+1}
 }
 return [k,paper[k][1],right,!!flag]
 })
 const session=timed?db.timed:null
 const entry={id,time:now,results,full:!attempt.retry&&attempt.group.length===paper.length,ms:session?.ms||0}
 db.rounds.push(entry)
 if(db.timed?.id===id)delete db.timed
 if(timed)read(id)
}
function dueQuestions(){
 const sets={}
 for(const [key,x] of Object.entries(db.revisit)){
 const [n,k]=key.split(':').map(Number)
 if(x.due<=Date.now()&&get(n))(sets[n]??=[]).push(k)
 }
 return sets
}
async function reviewDue(n){
 dlg.close();await read(n);startPractice()
 if(!attempt.done)return
 const group=(dueQuestions()[n]||[]).filter(k=>paper[k])
 if(group.length)newRound(true,group)
}
function firstStats(){
 const types=new Map(),seen=new Set()
 let total=0,right=0
 for(const r of db.rounds){
 if(!r.full||seen.has(r.id))continue
 seen.add(r.id)
 for(const [,type,ok] of r.results){
 const t=types.get(type)||{type,n:0,correct:0}
 t.n++;total++;if(ok){t.correct++;right++}
 types.set(type,t)
 }
 }
 return {total,right,types:[...types.values()].sort((a,b)=>b.n-b.correct-(a.n-a.correct))}
}
function progressReport(){
 const stats=firstStats(),due=dueQuestions()
 const tips={细节:'圈出题干中的人物、时间和范围，再逐项核对。',推断:'找出依据，排除扩大范围、颠倒因果的选项。',主旨:'先概括各段作用，再选覆盖全文的说法。',态度:'区分作者与受访者，留意 may、yet 和否定。',词义:'把候选词放回原句，检查搭配与上下文。',例证:'回到例子前一句，找出它要支持的观点。'}
 const dueWords=db.words.filter(w=>w.due<=Date.now()).length
 const future=Object.values(db.revisit).filter(x=>x.due>Date.now()).sort((a,b)=>a.due-b.due)
 workshop('学习报告',`<h3>首轮正确率　${stats.total?Math.round(stats.right*100/stats.total)+'%':'尚无记录'}</h3><small>仅统计升级后每篇首次整组交卷，重练单列。共 ${stats.total} 题。</small>
 ${stats.types.map(t=>`<div class=skill><b>${E(t.type)}</b><progress value="${t.correct}" max="${t.n}"></progress>${t.correct}/${t.n}</div>${t.correct<t.n&&tips[t.type]?`<small>${tips[t.type]}</small>`:''}`).join('')}
 <div class=route>答错或标记「没把握」的题，次日复习。到期答对后间隔 3 天、7 天再练。提前重做不会取消到期复习。${future.length?`<br>下次复习　${new Date(future[0].due).toLocaleString('zh-CN')}`:''}</div>
 ${Object.entries(due).map(([i,ks])=>`<article>${E(get(+i).t)} <button class=primary onclick="reviewDue(${+i})">${db.practice[i]?.done?'复习 '+ks.length+' 题':'继续答题'}</button></article>`).join('')}
 <div class=flex>${dueWords?`<button class=primary onclick="dlg.close();go(2);begin()">复习 ${dueWords} 个词</button>`:''}<button class=soft onclick="reviewShelf()">阅读练习记录</button></div>
 <h3 style="margin:24px 0 10px">最近交卷</h3>${db.rounds.slice(-12).reverse().map(r=>`<article><small>${new Date(r.time).toLocaleDateString('zh-CN')} · ${r.full?'整篇':'重练'} · 答对 ${r.results.filter(x=>x[2]).length}/${r.results.length}${r.ms?' · 阅读与答题 '+durationText(r.ms):''}</small>${E(get(r.id).t)}<small>${r.results.filter(x=>!x[2]||x[3]).map(x=>'第 '+(x[0]+1)+' 题 '+E(x[1])+(x[2]?' · 没把握':' · 答错')).join('　')}</small></article>`).join('')||'<small>完成一组练习后查看。</small>'}`)
}

function toggleFlag(k){
 const flags=attempt.flags??=[]
 if(flags.includes(k))flags.splice(flags.indexOf(k),1)
 else flags.push(k)
 save();displayQuestion()
}
