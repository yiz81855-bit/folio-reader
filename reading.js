const tip=document.createElement('aside')
tip.className='lookup';tip.hidden=true;tip.setAttribute('aria-label','划词即译')
document.body.append(tip)
let ticket=0; const dictionaries=new Map()
function hideTip(){ticket++;tip.hidden=true}
function loadDict(letter){
 if(location.protocol==='file:')letter='local'
 if(!dictionaries.has(letter))dictionaries.set(letter,(async()=>{
  if(location.protocol!='file:'){
    const r=await fetch('./words-'+letter+'.json',{cache:'force-cache'})
    if(!r.ok)throw Error()
    return r.json()
  }
  return JSON.parse(document.getElementById('localDict').textContent)
 })().catch(e=>{dictionaries.delete(letter);throw e}))
 return dictionaries.get(letter)
}
function lookupWord(dict,k){
 let v=Object.hasOwn(dict,k)?dict[k]:null,base=k
 if(typeof v==='string'){base=v;v=dict[v]}
 if(!Array.isArray(v))return
 return {base,ipa:v[0],zh:v[1]}
}
function putTip(rect,body){
 tip.innerHTML=`<button aria-label="关闭查词" class=tipclose onclick="hideTip()">✕</button>${body}`
 tip.hidden=false
 tip.style.left=Math.max(10,Math.min(innerWidth-tip.offsetWidth-10,rect.left))+'px'
 const y=rect.bottom+10
 tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,y+tip.offsetHeight<innerHeight?y:rect.top-tip.offsetHeight-10))+'px'
}
function whichSentence(i,off){
 let start=0,txt=a.p[i][0],arr=syntax[id]?.[i]||[]
 for(let j=0;j<arr.length;j++){
  const k=txt.indexOf(arr[j][0],start)
  if(k<0)continue
  start=k+arr[j][0].length
  if(off<start)return j
 }
 return 0
}
async function lookup(range,para){
 let raw=range.toString().trim().replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g,'')
 if(!raw||raw.length>650)return hideTip()
 let k=raw.toLowerCase().replaceAll('’',"'").replace(/'s$/,'')
 let i=Number(para.closest('.block').id.slice(1))
 let before=range.cloneRange();before.selectNodeContents(para);before.setEnd(range.startContainer,range.startOffset)
 let j=whichSentence(i,before.toString().length)
 selected=raw
 let rect=range.getClientRects()[0]||range.getBoundingClientRect(),seq=++ticket
 let found=notes().find(x=>x[0].toLowerCase()===k)?.[1]||lex[k]
 if(typeof found!='string')found=''
 let result,msg=''
 putTip(rect,`<b>正在查词…</b>`)
 try{
 const dict=await loadDict(k[0])
 result=lookupWord(dict,k)
 if(!result&&!found&&k.includes(' ')){
 let terms=[...new Set(k.match(/[a-z]+(?:[-'][a-z]+)*/g)||[])].filter(w=>w.length>2).slice(0,6)
 let words=(await Promise.all(terms.map(async w=>[w,lookupWord(await loadDict(w[0]),w)]))).filter(x=>x[1])
 if(words.length)msg=words.map(([w,v])=>w+'　'+v.zh.split('\n')[0]).join('\n')
 }
 }catch{msg='词典未加载，请检查网络后重试。'}
 if(seq!==ticket)return
 let single=/^[a-z]+(?:'[a-z]+)*$/.test(k),base=lemma(k)
 let match=matches(para.textContent).find(x=>x.start<=before.toString().length&&x.end>=before.toString().length+raw.length)
 let meaning=found||result?.zh||msg||''
 if(match)meaning=[match.raw+' · '+match.meaning+' ≈ '+match.alt,meaning].filter(Boolean).join('\n')
 let idx=db.words.findIndex(x=>x.w.toLowerCase()===raw.toLowerCase()&&x.id===id)
 putTip(rect,`<div class="termline">${E(raw)}</div>${labels(k)}<small>${result?.base&&result.base!==k?'原形 '+E(result.base)+'　':''}${result?.ipa?'/'+E(result.ipa)+'/':''}</small>
 ${!result&&!found&&msg&&k.includes(' ')?'<small>逐词释义</small>':''}<div class="def">${E(result?.zh&&match?result.zh:meaning||'暂未收录，点「标注」补充释义。')}</div>
 ${match?senseBox(match):''}${single?' <div class="choices" id="markKnown">'+choice(base)+'</div>':''}<div class="flex"><button class=soft id=hear>朗读</button><button id=annotate>标注</button>${syntax[id]?.[i]?'<button id=structure>句法</button>':''}${meaning&&!meaning.startsWith('词典未加载')?`<button class="primary right" id=keep>${idx<0?'＋ 收藏':'取消收藏'}</button>`:''}</div>`)
 if(single)$('#markKnown').onclick=e=>{if(e.target.dataset.score){setWord(base,+e.target.dataset.score);$('#markKnown').innerHTML=choice(base)}}
 $('#hear').onclick=()=>speak(raw)
 $('#annotate').onclick=()=>{hideTip();selected=raw;addNote()}
 if($('#structure'))$('#structure').onclick=()=>{hideTip();analyzeBlock(i,j)}
 if($('#keep'))$('#keep').onclick=()=>{
  if(idx<0)db.words.unshift({w:raw,z:meaning,id,due:0,level:0,created:Date.now()})
  else db.words.splice(idx,1)
  save();hideTip();bindReading();notify(idx<0?'已加入生词本':'已移除')
 }
}
let selectionTimer
function checkSelection(){
 clearTimeout(selectionTimer)
 selectionTimer=setTimeout(()=>{
 const sel=getSelection()
 if(!sel.rangeCount||sel.isCollapsed||dlg.open||tip.contains(sel.anchorNode))return
 const r=sel.getRangeAt(0),para=r.startContainer.parentElement?.closest('.en')
 if(para&&para.contains(r.endContainer))lookup(r.cloneRange(),para)
 },220)
}
document.addEventListener('selectionchange',checkSelection)
document.addEventListener('pointerdown',e=>{if(!tip.contains(e.target))hideTip()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()})
window.addEventListener('scroll',hideTip,{passive:true})
window.addEventListener('resize',hideTip)
main.addEventListener('click',e=>{
 let para=e.target.closest('.en')
 if(!para||!getSelection().isCollapsed||dlg.open)return
 let pt=document.caretPositionFromPoint?.(e.clientX,e.clientY),r=document.caretRangeFromPoint?.(e.clientX,e.clientY)
 let node=pt?.offsetNode||r?.startContainer,n=pt?.offset??r?.startOffset
 if(!node||node.nodeType!==3||!para.contains(node))return
 for(const m of node.data.matchAll(/[A-Za-z]+(?:[-’'][A-Za-z]+)*/g)){
 if(n<m.index||n>m.index+m[0].length)continue
 const range=document.createRange();range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length)
 if([...range.getClientRects()].some(b=>e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom))lookup(range,para)
 break
 }
})
let curParse=null
function speakLine(i,j){
 const s=syntax[id]?.[i]?.[j]?.[0]
 if(s)speak(s)
}
function analyzeBlock(i,j){
 const sentences=syntax[id]?.[i];if(!sentences)return
 const longest=sentences.reduce((best,s,n)=>s[0].length>sentences[best][0].length?n:best,0)
 if(j==null)j=0
 curParse=[i,j,sentences.length]
 const [line,parts,mods]=sentences[j]
 const core=parts.some(x=>x[0]==='谓语')&&parts.some(x=>x[0]==='主语')
 const longHint=sentences.length>1?(j===longest?'<span class=longBadge>长句</span>':`<button class=soft onclick="analyzeBlock(${i},${longest})">看本段长句（第 ${longest+1} 句）</button>`):''
 let nav=`<div class="flex spread sentence-nav"><button ${!j?'disabled':''} onclick="analyzeBlock(${i},${j-1})">← 上一句</button><div class="flex"><small>第 ${i+1} 段 · ${j+1} / ${sentences.length}</small>${longHint}</div><button ${j+1>=sentences.length?'disabled':''} onclick="analyzeBlock(${i},${j+1})">下一句 →</button></div>`
 modal('句法结构',`${nav}<div class=sample>${E(line)}</div>
 <button class=soft onclick="speakLine(${i},${j})">朗读本句</button>
 <h4>主干</h4>${core?'':'<small>片段或省略句</small>'}
 <div class=parts>${parts.map(([k,v])=>`<div><b>${k}</b><strong>${E(v)}</strong></div>`).join('')}</div>
 ${mods.length?'<h4>从句与修饰</h4>':''}${mods.map(([k,v,h])=>`<section class=mod><b>${k}</b>　${E(h)}<strong>${E(v)}</strong></section>`).join('')}
 ${a.p[i][1]?`<details style="margin-top:16px"><summary>本段参考译文</summary><p>${E(a.p[i][1])}</p></details>`:''}`)
 dlg.classList.add('analysis');dlg.scrollTop=0
}
document.addEventListener('keydown',e=>{
 if(!dlg.open||!dlg.classList.contains('analysis')||!curParse)return
 const [i,j,len]=curParse
 if(e.key==='ArrowLeft'&&j>0){e.preventDefault();analyzeBlock(i,j-1)}
 if(e.key==='ArrowRight'&&j+1<len){e.preventDefault();analyzeBlock(i,j+1)}
})
dlg.addEventListener('close',()=>{dlg.classList.remove('analysis');curParse=null;if(audioIdx<0)stopAudio()})

