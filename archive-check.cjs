const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
let disk=read('issues.json'),clock=Date.parse(JSON.parse(disk).issues.at(-1).date+'T17:00Z')
const initial=JSON.parse(disk).issues.length
const original=JSON.parse(disk).issues[0]
const mock={...fs,readFileSync:(f,t)=>f==='issues.json'?disk:fs.readFileSync(f,t),writeFileSync:(f,v)=>{assert.equal(f,'issues.json');disk=v}}
let scope={module:{},require:f=>f==='fs'?mock:require(f),Date:class extends Date{constructor(...args){super(...(args.length?args:[clock]))}}}
vm.runInNewContext(read('editions.cjs'),scope)
function run(ok=true){let feed=JSON.parse(read('daily.json'));if(ok)feed.feeds.q={date:new Date(clock).toISOString()};scope.module.exports(feed,{},null,true);return JSON.parse(disk).issues}
for(let i=1;i<=11;i++){
 let a=run(),b=run()
 assert.deepEqual(a,b);assert.deepEqual(a[0],original)
 assert.equal(a.length,i+initial)
 assert.equal(new Set(a.at(-1).ids).size,7)
 let hits=a.at(-1).ids.filter(x=>a.at(-2).ids.includes(x))
 console.log(a.at(-1).date,a.at(-1).label,hits.length)
 clock+=86400000
}
assert.equal(run(false).length,initial+11)
