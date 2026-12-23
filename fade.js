let fade=null
const presets=[[0,'完整原文'],[15,'核心词汇'],[30,'词汇与搭配'],[50,'句式还原'],[80,'主动复述'],[100,'中文回译']]
function stopTraining(){
 cancelWatch()
 fade=null
}
function startFade(){
 readerMore(false);stopAudio()
 const current=[...main.querySelectorAll('.block')].find(x=>x.getBoundingClientRect().bottom>80)
 const p=current?.id
 fade={rate:30,top:scrollY,p,offset:current?.getBoundingClientRect().top,answers:new Set(),groups:[],zh:false}
 const training=fade
 $('.reader').classList.add('training')
 for(const [i,[s,z]] of a.p.entries()){
 const section=$('#p'+i)
 if(!section.querySelector('.en'))section.insertAdjacentHTML('afterbegin',`<p class=en lang=en>${E(s)}</p>`)
 if(z&&!section.querySelector('.zh'))section.insertAdjacentHTML('beforeend',`<p class=zh>${E(z)}</p>`)
 }
 const bi=a.p.every(p=>p[1])
 $('.tools').insertAdjacentHTML('beforeend',`<div class=fadePanel><div class=fadeNav><strong>渐隐 <output>30%</output></strong><input id=fadeSlider aria-label="隐藏比例" type=range min=0 max=100 value=30 oninput="setFade(+this.value)"><button id=transBtn onclick="flipTranslation()" ${bi?'':'disabled'}>${bi?'译文':'无完整译文'}</button><button onclick="toggleFullPlay()" id=dictate>听写</button><button onclick="exitFade()">退出</button></div>
 <div class=fadeNav>${presets.map(([v,t])=>`<button data-rate=${v} title="${t}" onclick="setFade(${v})">${v}%</button>`).join('')}<small id=fadeLabel></small></div>
 <div class=fadeNav><button onclick="revealUnit(false)">揭晓一句</button><button onclick="revealUnit(true)">揭晓一段</button><button onclick="revealAll()">全部揭晓</button><button onclick="fade.answers.clear();renderFade()">重练</button><button onclick="typeGap()">输入核对</button></div></div>`)
 bindReading()
 let counter=0
 readingMap.forEach(({words,hits},i)=>{
 const s=a.p[i][0]
 const ends=segmenter?[...segmenter.segment(s)].map(t=>t.index+t.segment.length):[s.length]
 const phrases=[...hits,...matches(s),...notes().flatMap(([w])=>{const pos=s.toLowerCase().indexOf(w.toLowerCase());return pos<0?[]:[{start:pos,end:pos+w.length}]})]
 for(let k=0;k<words.length;k++){
 const w=words[k],phrase=phrases.find(t=>t.start===w.start)
 let last=k
 if(phrase)while(last+1<words.length&&words[last+1].end<=phrase.end)last++
 const rank=phrase?.idx!=null?100:phrase?88:/^(however|although|therefore|whereas|despite|because|instead|consequently|unless|otherwise|while|nevertheless)$/.test(w.raw)?82:flags(w.raw)&&!coreWords.has(w.raw)?67:coreWords.has(w.raw)?0:30
 training.groups.push({i,key:counter++,sent:ends.findIndex(n=>n>w.start),start:w.start,end:words[last].end,count:last-k+1,score:rank+Math.min(w.raw.length,12)+Math.sin((i+1)*137+k*7)*4})
 k=last
 }
 })
 let count=0,total=training.groups.reduce((n,g)=>n+g.count,0)
 for(const g of [...training.groups].sort((a,b)=>b.score-a.score)){g.threshold=100*(count+g.count/2)/total;count+=g.count}
 setFade(30)
 if(p&&training.offset<100)scrollBy(0,$('#'+p).getBoundingClientRect().top-training.offset-80)
}
function setFade(rate){
 fade.rate=rate
 $('#fadeSlider').value=rate
 $('.fadeNav output').textContent=rate+'%'
 $('#fadeLabel').textContent=presets.find(x=>x[0]===rate)?.[1]||''
 document.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rate===rate))
 if(rate===100&&!fade.zh&&!$('#transBtn').disabled)flipTranslation()
 renderFade()
}
function flipTranslation(){
 fade.zh=!fade.zh
 $('.reader').classList.toggle('translated',fade.zh)
 $('#transBtn').setAttribute('aria-pressed',fade.zh)
}
function renderFade(){
 if(!fade)return
 for(let [i,{el}] of readingMap.entries()){
 if(!el)continue
 el.innerHTML=studyMarkup(a.p[i][0])
 decorate(el,fade.groups.filter(g=>g.i===i&&g.threshold<=fade.rate).map(g=>({...g,cls:fade.answers.has(g.key)?'revealed':'gap',data:{gap:g.key}})))
 }
}
function nextBlank(){
 const pending=fade.groups.filter(g=>g.threshold<=fade.rate&&!fade.answers.has(g.key))
 const g=pending.find(x=>document.querySelector('[data-gap="'+x.key+'"]')?.getBoundingClientRect().bottom>$('.tools').getBoundingClientRect().bottom)||pending[0]
 if(!g)notify('当前没有未揭晓的空白')
 return g
}
function revealUnit(block){
 const g=nextBlank();if(!g)return
 fade.groups.filter(x=>x.i===g.i&&(block||x.sent===g.sent)&&x.threshold<=fade.rate).forEach(x=>fade.answers.add(x.key))
 renderFade();scrollParaIfNeeded(g.i)
}
function revealAll(){fade.groups.filter(x=>x.threshold<=fade.rate).forEach(x=>fade.answers.add(x.key));renderFade()}
function typeGap(){
 const g=nextBlank();if(!g)return
 const s=a.p[g.i][0],answer=s.slice(g.start,g.end)
 const norm=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
 modal('还原原文',`<p lang=en>…${E(s.slice(Math.max(0,g.start-60),g.start))} ____ ${E(s.slice(g.end,g.end+60))}…</p><form id=checkGap><input id=guess autocomplete=off required placeholder="输入英文"><button class=primary>核对答案</button></form><p id=verdict></p>`)
 $('#checkGap').onsubmit=e=>{
 e.preventDefault()
 const ok=norm($('#guess').value)===norm(answer)
 $('#verdict').textContent=ok?'正确 · '+answer:'原文为 '+answer
 if(ok){fade.answers.add(g.key);renderFade()}
 }
}
main.addEventListener('click',e=>{
 const t=e.target.closest('[data-gap]')
 if(!fade||!t||!getSelection().isCollapsed)return
 e.stopImmediatePropagation()
 const k=Number(t.dataset.gap)
 if(fade.answers.has(k))fade.answers.delete(k);else fade.answers.add(k)
 renderFade()
},true)
function exitFade(){
 const old=fade;fade=null;stopAudio();reader();scrollTo({top:old.top,behavior:'instant'})
}
