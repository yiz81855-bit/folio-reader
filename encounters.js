const stagesZh=['陌生','熟悉','已掌握']
const stageOf=x=>x.stage??(x.level>=4?2:x.level?1:0)
const eventsOf=x=>Object.values(x.visits||{}).sort((a,b)=>a.at-b.at)
const lastVisit=x=>eventsOf(x).at(-1)?.at||x.created||0
const irregular={went:'go',gone:'go',ran:'run',running:'run',women:'woman',men:'man',children:'child',people:'person',mice:'mouse',teeth:'tooth',feet:'foot',better:'good',best:'good',worse:'bad',worst:'bad',wrote:'write',written:'write',took:'take',taken:'take',made:'make',making:'make',grew:'grow',grown:'grow',bought:'buy',thought:'think',did:'do',done:'do',was:'be',were:'be',is:'be',are:'be',had:'have',has:'have',gave:'give',given:'give',found:'find',studies:'study',studied:'study'}
function baseForm(w){
 const k=cleanWord(w)
 if(Object.hasOwn(irregular,k))return irregular[k]
 const simple=lemma(k)
 if(simple!==k)return simple
 if(/^[a-z]{3,}ies$/.test(k))return k.slice(0,-3)+'y'
 if(/(ches|shes|xes|sses|zes)$/.test(k))return k.slice(0,-2)
 return /[a-z]{3,}s$/.test(k)&&!/(ss|us|is|ous|ics|ness|news)$/.test(k)?k.slice(0,-1):k
}
function terms(s,forms){
 return [...s.matchAll(wordPattern)].map(m=>({raw:cleanWord(m[0]),start:m.index,end:m.index+m[0].length,base:forms?.[m.index]||baseForm(m[0])}))
}
function savedPattern(w){
 if(w.bases)return w.bases
 const parts=terms(w.w)
 if(!parts.length)return []
 const src=get(w.id)
 if(src&&Array.isArray(src.p)){
 for(let i=0;i<src.p.length;i++){
 const s=src.p[i][0],pos=s.toLowerCase().indexOf(w.w.toLowerCase())
 if(pos<0||/[a-z]/i.test(s[pos-1]||'')||/[a-z]/i.test(s[pos+w.w.length]||''))continue
 return w.bases=parts.map(p=>src.forms?.[i]?.[pos+p.start]||p.base)
 }}
 return parts.map(t=>t.base)
}
function termMatches(s,words,patterns){
 let found=[]
 for(let i=0;i<words.length;i++){
 const match=patterns.find(({parts})=>parts.every((base,j)=>{
 const t=words[i+j]
 if(!t||j&&!/^[\s-]+$/.test(s.slice(words[i+j-1].end,t.start)))return false
 if(t.base===base)return true
 if(a.forms)return false
 return [base+'ed',base+'ing',base+'er',base+'est',...(base.endsWith('e')?[base+'d',base.slice(0,-1)+'ing',base+'r',base+'st']:[]),...(base.endsWith('y')?[base.slice(0,-1)+'ied',base.slice(0,-1)+'ier',base.slice(0,-1)+'iest']:[])].includes(t.raw)
 }))
 if(!match)continue
 const end=i+match.parts.length-1
 found.push({start:words[i].start,end:words[end].end,idx:match.idx})
 i=end
 }
 return found
}
// Keep annotated and exam spans intact when an expression crosses their boundaries.
function decorate(el,spans){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 let nodes=[],pos=0,t
 while(t=walker.nextNode()){nodes.push([t,pos]);pos+=t.length}
 for(let [node,off] of nodes){
 const stop=off+node.length
 for(let span of spans.filter(x=>x.end>off&&x.start<stop).reverse()){
 const lo=Math.max(span.start-off,0),hi=Math.min(span.end,stop)-off
 const r=document.createRange();r.setStart(node,lo);r.setEnd(node,hi)
 const mark=document.createElement('span')
 mark.className=span.cls;Object.assign(mark.dataset,span.data)
 r.surroundContents(mark)
 }
 }
}
let pendingWatch=false,observer,visitTimers=new Map(),readingMap=[]
function cancelWatch(){
 pendingWatch=false;observer?.disconnect()
 for(const v of visitTimers.values())clearTimeout(v)
 visitTimers.clear()
}
function rememberParagraph(i){
 let changed=false
 for(const hit of readingMap[i]?.hits||[]){
 const w=db.words[hit.idx]
 if(!w||w.id===id)continue
 const visible=[...readingMap[i].el.querySelectorAll(`[data-again="${hit.idx}"]`)].some(t=>{let y=t.getBoundingClientRect().top;return y>65&&y<innerHeight-20})
 if(!visible)continue
 const k=a.uid+'-'+i
 w.visits??={}
 if(w.visits[k])continue
 w.visits[k]={at:Date.now(),id,i,uid:a.uid};changed=true
 }
 if(changed)save()
}
function bindReading(){
 cancelWatch()
 if(!$('.reader'))return
 const prior=db.words.filter(w=>!w.bases).length
 const patterns=db.words.map((w,idx)=>({parts:savedPattern(w),idx})).filter(x=>x.parts.length).sort((a,b)=>b.parts.length-a.parts.length)
 if(prior!==db.words.filter(w=>!w.bases).length)save()
 readingMap=a.p.map(([s],i)=>{
 const el=$('#p'+i+' .en'),words=terms(s,a.forms?.[i]),hits=termMatches(s,words,patterns)
 if(el){
 el.innerHTML=studyMarkup(s)
 decorate(el,hits.filter(h=>db.words[h.idx].id!==id).map(h=>({...h,cls:!db.hideSeen&&(db.showMaster||stageOf(db.words[h.idx])<2)?'again':'quietTerm',data:{again:h.idx}})))
 }
 return {el,words,hits}
 })
 if(fade)renderFade()
 if(!patterns.length||fade)return
 observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
 if(!target.isConnected)continue
 const i=+target.closest('.block').id.slice(1)
 clearTimeout(visitTimers.get(target))
 if(isIntersecting)visitTimers.set(target,setTimeout(()=>{
 const r=target.getBoundingClientRect()
 if(target.isConnected&&!document.hidden&&!dlg.open&&!fade&&r.top<innerHeight*.85&&r.bottom>90)rememberParagraph(i)
 },1800))
 }
 },{rootMargin:'-85px 0px -12% 0px'})
 pendingWatch=true
}
function startWatch(){
 if(!pendingWatch||!$(".reader")||dlg.open||fade)return
 pendingWatch=false
 for(const x of readingMap)if(x.el&&x.hits.length)x.el.querySelectorAll("[data-again]").forEach(t=>observer.observe(t))
}
for(const event of ['wheel','touchmove'])window.addEventListener(event,startWatch,{passive:true})
main.addEventListener('pointerdown',e=>{if(e.target.closest('.block'))startWatch()})
document.addEventListener('keydown',e=>{if(['ArrowDown','PageDown',' ','End','ArrowUp','PageUp'].includes(e.key))startWatch()})
function changeStage(idx,value){
 const w=db.words[idx];w.stage=+value
 w.level=[0,1,4][w.stage];w.due=w.stage?Date.now()+[0,1,30][w.stage]*86400000:0
 save()
 if($('.reader'))bindReading()
 else if(page===2)list()
}
async function timeline(idx){
 const w=db.words[idx]
 if(!w)return
 const visits=eventsOf(w)

 const history=[{id:w.id,at:w.created},...visits]
 modal('词汇重逢',`<div class=timeline><h2 lang=en>${E(w.w)} <button onclick="speak(db.words[${idx}].w)">朗读</button></h2><p>${E(w.z)}</p>
 <small>${w.created?'首次遇见（收藏） '+cnDate(w.created):'早期收藏日期未记录'}　·　重逢 ${visits.length} 次</small>
 <label class=pref>掌握程度<select onchange="changeStage(${idx},this.value)">${stagesZh.map((v,i)=>`<option value=${i} ${stageOf(w)===i?'selected':''}>${v}</option>`).join('')}</select></label>
 <div id=occurrences>正在整理例句…</div></div>`)
 const root=$('#occurrences')
 const parts=await Promise.all(history.map(async v=>{
 const x=get(v.id)
 if(!x||v.uid&&x.uid!==v.uid||!await hydrate(v.id))return '<p>原文暂时无法加载</p>'
 let html=''
 x.p.forEach(([s,z],i)=>{
 if(v.i!=null&&i!==v.i)return
 const hits=termMatches(s,terms(s,x.forms?.[i]),[{idx,parts:savedPattern(w)}])
 if(!hits.length)return
 const sentences=segmenter?[...segmenter.segment(s)].filter(t=>hits.some(h=>h.start>=t.index&&h.start<t.index+t.segment.length)).map(t=>t.segment):[s]
 html+=`<button class=quoteRow onclick="dlg.close();read(${v.id},()=>jumpPara(${i}))"><small>${E(x.m)} · ${v.at?cnDate(v.at):'原收藏'} · ${i+1} ↗</small><b>${E(x.t)}</b><p lang=en>${E(sentences.join(' '))}</p>${z?'段译 · '+E(z):''}</button>`
 })
 return html
 }))
 root.innerHTML=parts.join('')
}
let wordOrder=''
function arrangeWords(arr){
 const val=x=>wordOrder==='count'?eventsOf(x).length:wordOrder==='recent'?lastVisit(x):wordOrder==='stage'?-stageOf(x):0
 return arr.sort((a,b)=>val(b.x)-val(a.x))
}
main.addEventListener('click',e=>{
 if(!getSelection().isCollapsed)return
 const term=e.target.closest('[data-again]')
 if(!term||e.target.closest('[data-gap]'))return
 e.stopImmediatePropagation();rememberParagraph(+term.closest(".block").id.slice(1));timeline(+term.dataset.again)
},true)
