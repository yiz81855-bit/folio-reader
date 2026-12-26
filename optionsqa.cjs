const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:process.env.BROWSER_CHANNEL||'msedge'})})
try{
for(const width of [390,820,1440,320]){
const p=await b.newPage({viewport:{width,height:910}})
p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(40000)
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
const click=s=>p.locator(s).first().click(),ev=f=>p.evaluate(f),ok=async f=>assert(await ev(f),String(f))
const fit=()=>ok(()=>document.documentElement.scrollWidth<=innerWidth+1)
const url=process.argv[2]||'http://127.0.0.1:8193/'
await p.goto(url)
await ev(()=>localStorage.setItem('folio-v1',JSON.stringify({imports:[
{t:'QA test A',z:'',date:'',m:'Local',c:'test',p:[['Children made a decision and ran.','甲']],w:[]},
{t:'QA test B',z:'',date:'',m:'Local',c:'test',p:[['A child makes a decision, then runs. Childlike is different.','乙'],['The weather is good.','天气很好。']],w:[]}],
words:['children','make a decision','decision','run'].map(w=>({w,id:3,z:'测试',level:1,due:0})),
clips:[{s:'saved',draft:'old',n:0,id:0}],read:{0:{time:1234,done:[0],pos:0,notes:[['a','z']]}},mode:1})))
await p.reload()
await fit();await ok(()=>document.title.startsWith('options')&&document.querySelectorAll('.spreadBook .pick').length===7)
await click('.editionNav button:last-child');await fit()
await ok(()=>document.querySelectorAll('a.pubEntry').length>0&&!document.querySelector('button.pubEntry'))
await click('.collections button:last-child')
await click('[data-publication="Carbon Brief"]');await fit()
await ok(()=>[...document.querySelectorAll('.pubEntry')].every(a=>new URL(a.href).hostname.endsWith('carbonbrief.org')))
await click('.collections button:nth-child(2)');await fit()
await ok(()=>!!document.querySelector('button.pubEntry')&&[...document.querySelectorAll('.pubEntry')].every(b=>/\b4([0-4]\d|50) 词/.test(b.innerText)))
await click('button.pubEntry');await p.waitForSelector('.reader')
await click('.jumpBtn');await click('[data-para="1"]')
await ok(()=>document.activeElement.id==='p1'&&document.querySelector('#p1').getBoundingClientRect().top>=0)
await click('.typeBtn');await p.waitForSelector('dialog[open] .pref');await p.keyboard.press('Escape')
await click('.brand')
await click('.folioLine button');await click('.issueRow')
await click('.pick');await p.waitForSelector('.reader');await fit()
await click('.moreBtn');await click('.worklinks button');await ok(()=>document.querySelectorAll('.ideas article').length===a.p.length)
await p.keyboard.press('Escape');await click('.fadeStart')
for(let v of [0,15,30,50,80,100]){
 await click('[data-rate="'+v+'"]')
 assert.equal(await ev(()=>fade.rate),v)
 if(!v)await ok(()=>!document.querySelector('.gap'))
 else await ok(()=>!!document.querySelector('.gap'))
 await fit()
}
await click('.gap');await click('.revealed');await click('button:has-text("揭晓一句")');await click('button:has-text("揭晓一段")')
await click('button:has-text("输入核对")');await p.fill('#guess',await ev(()=>{let g=nextBlank();return a.p[g.i][0].slice(g.start,g.end).toUpperCase()+'!'}));await click('#checkGap button');await ok(()=>document.querySelector('#verdict').textContent.includes('正确'))
await p.keyboard.press('Escape')
await click('button:has-text("全部揭晓")');await ok(()=>!document.querySelector('.gap'));await click('button:has-text("重练")');await click('.fadeNav button:has-text("退出")')
await ok(()=>!fade&&db.mode===1&&document.querySelector('.en+.zh'))
await click('nav button:nth-child(2)');await fit();await p.selectOption('[aria-label="阅读方式"]','全文精读');await ok(()=>document.querySelectorAll('button.pubEntry').length>0&&!document.querySelector('a.pubEntry'))
await p.selectOption('[aria-label="选择刊物"],[aria-label="全部刊物"]','Global Voices');await click('button:has-text("收藏本刊")');await fit()
await ev(()=>read(4));await ok(()=>document.querySelectorAll('.again').length===3);await p.waitForTimeout(2000);await ok(()=>!db.words[0].visits);await p.mouse.wheel(0,25);await p.waitForTimeout(2200)
await ok(()=>eventsOf(db.words[0]).length===1&&!db.words[2].visits)
await ev(()=>formatChange('size',22));await p.mouse.wheel(0,20);await p.waitForTimeout(1950)
await ok(()=>eventsOf(db.words[0]).length===1)
await click('.again');await p.waitForSelector('.quoteRow');await ok(()=>document.querySelectorAll('.quoteRow').length>=2)
await p.selectOption('.timeline select','2');await p.keyboard.press('Escape');await ok(()=>!document.querySelector('.again[data-again="0"]'))
await click('nav button:nth-child(3)');await fit();await p.selectOption('[aria-label="词汇排序"]','count')
await click('nav button:nth-child(4)');await fit();await click('header .theme');await ok(()=>document.documentElement.classList.contains('night'))
await click('header .primary');await click('#applySettings');await p.reload()
await ok(()=>db.read[0].notes[0][1]==='z'&&db.clips[0].draft==='old'&&db.words[0].stage===2&&db.prefs.pubs.includes('Global Voices'))
await ev(()=>read(4));await p.mouse.wheel(0,25);await p.waitForTimeout(1950);await ok(()=>eventsOf(db.words[0]).length===1)
assert.deepEqual(errors,[]);console.log(width,'OK');await p.close()
}
}finally{await b.close()}})()
