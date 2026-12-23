// options edition prints. Original vector artwork, 640 × 320.
const printCache=new Map()
function editionPrint(index){
 if(printCache.has(index))return printCache.get(index)
 const ink='#102f39',teal='#22766d',blue='#37658d',gold='#f3b34e',red='#df5739',ivory='#fff1cd',mint='#9ac9b4',rose='#efa78b',plum='#553d58',night='#182648'
 const palettes=[
 [gold,red,ink],[rose,plum,teal],[mint,blue,ink],[gold,red,teal],[night,blue,gold],
 [rose,red,plum],[rose,red,ink],[mint,teal,blue],[gold,teal,ink],[mint,teal,ink],
 [ivory,gold,teal],[red,plum,night],[blue,night,red],[mint,blue,ink],[rose,teal,ink],
 [gold,teal,ink],[red,gold,night],[mint,teal,plum],[blue,night,red]]
 const [sky,b,c]=palettes[index]||[ivory,red,teal]
 const rep=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const path=(d,f,s='none',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
 const line=(d,s,w=2)=>path(d,'none',s,w)
 const circle=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
 const rect=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`
 const group=(t,v)=>`<g transform="${t}">${v}</g>`
 const place=(x,y,r,z,v)=>group(`translate(${x} ${y}) rotate(${r}) scale(${z})`,v)
 const birds=(x,y,f=ink)=>rep(5,i=>place(x+24*i,y+15*Math.sin(i*4),i*8-15,.5+i*.12,line('M-12 -5Q-3 -5 0 3Q6 -6 15 -6',f,2.4)))
 const mountains=(y,f)=>path(`M0 ${y}l95 -50 31 14 87 -39 125 62 99 -55 45 29 86 -30 72 21V330H0Z`,f)
 const pines=(y,f,h=1)=>rep(31,i=>place(i*22,y+14*Math.sin(i),0,h*(1+.42*Math.sin(i*91)),path('M-25 60L-11 34H-18L-7 9H-13L0 -31 14 9H8L21 34H12L26 60Z',f)))
 const skyline=(base,f,lit)=>rep(19,i=>{
 const h=50+85*Math.sin(i*47+base)**2
 return rect(i*35,base-h,36,h+120,f)+rep(3,j=>rep(6,k=>k*17<h-14&&Math.sin(i*33+j*7+k*51)>.32?rect(i*35+6+j*10,base-h+8+k*17,5,9,lit):''))
 })
 const bust=(f)=>path('M-132 166Q-122 111 -58 99L-45 62Q-102 2 -73 -59Q-41 -120 23 -88Q64 -70 60 -19L81 10L63 15L66 25L60 29L64 35L58 42Q65 67 20 58L27 92Q90 107 117 166Z',f)
 const leaf=(x,y,z,r,f)=>place(x,y,r,z,path('M0 0Q-60 -53 0 -120Q59 -49 0 0Z',f)+line('M0 8V-99M0 -24L-18 -53M0 -41L19 -74M0 -61L-15 -77',ink,1.6))
 const person=(x,y,z,f)=>place(x,y,0,z,circle(0,-44,12,f)+path('M-24 22L-17 -21Q0 -42 17 -21L25 22Z',f))
 const sun=(x,y,r,f)=>circle(x,y,r,f)+rep(10,i=>rect(x-r,y+r*.15+i*r*.085,2*r,i*.48,sky))
 const star=(x,y,z,f=ivory)=>place(x,y,0,z,path('M0 -18Q2 -1 15 0Q1 1 0 18Q-2 1 -15 0Q-1 -2 0 -18',f))
 const stars=rep(42,i=>star((i*131)%640,(i*59)%242,.11+.36*Math.sin(i)**2))
 const coin=(x,y,r)=>circle(x,y,r,gold)+circle(x,y,r*.81,red)+circle(x,y,r*.74,gold)+path(`M${x} ${y-r*.5}l${r*.32} ${r*.5} -${r*.32} ${r*.5} -${r*.32} -${r*.5}Z`,ivory)
 const globe=(x,y,r,f)=>circle(x,y,r,f)+rep(5,i=>`<ellipse cx="${x}" cy="${y}" rx="${r*(i+1)/5}" ry="${r}" fill="none" stroke="${ivory}" stroke-width="1.5"/>`)+rep(7,i=>{let a=(i-3)/4;return line(`M${x-r*Math.sqrt(1-a*a)} ${y+a*r}h${2*r*Math.sqrt(1-a*a)}`,ivory,1.5)})
 const wind=(x,y,z)=>place(x,y,0,z,path('M-8 211L-2 0H2L8 211',ivory,teal,1)+rep(3,j=>group('rotate('+(j*120+26)+')',path('M0 0L-8 -31L1 -113L4 -27Z',ivory)))+circle(0,0,6,ink))
 const fish=(x,y,z,r,f)=>place(x,y,r,z,path('M-65 0L-102 -29L-97 26L-65 0Q2 -57 73 -1Q2 54 -65 0',f)+circle(45,-5,4,ink)+line('M30 -21Q13 0 30 19M7 -14L-18 0L9 8',ink,2))
 const art=[
 ()=>sun(338,136,111,ivory)+mountains(238,b)+rep(9,i=>rect(53*i,220-i*22,55,230,i%2?teal:ink))+path('M18 212L480 20L480 39L18 230Z',ink)+person(305,82,1.03,ink)+coin(417,42,32)+rep(6,i=>rect(468+i*24,223-i*17,17,130,red)),
 ()=>sun(314,140,98,ivory)+skyline(251,plum,rose)+path('M0 287Q240 211 348 279L640 208V320H0',ink)+place(352,165,0,1.15,line('M0 -83V85M-27 -44H27M-41 14H41',ink,7)+path('M-10 83L-3 -94H3L10 83Z',ink)+circle(0,-35,19,ink))+birds(136,62),
 ()=>globe(320,155,121,blue)+rep(3,i=>group('rotate('+(-29+i*25)+' 320 155)',`<ellipse cx="320" cy="155" rx="244" ry="65" fill="none" stroke="${ink}" stroke-width="2"/>`+circle(77,155,9,red)))+circle(392,72,11,gold)+circle(270,223,8,red)+path('M492 220L423 132L530 170L493 179Z',ivory)+path('M423 132L493 179L490 202Z',red),
 ()=>sun(320,138,106,ivory)+birds(328,53)+mountains(255,red)+path('M0 230L320 293L640 208V320H0Z',ink)+path('M320 280Q220 217 75 231L90 133Q240 107 320 199Q415 111 550 131L571 224Q424 216 320 280Z',ivory)+path('M320 280L320 199Q415 111 550 131L571 224Q424 216 320 280Z',mint)+rep(6,i=>line(`M118 ${150+i*11}q114 -7 182 56M345 ${202+i*11}q72 -56 182 -55`,teal,1.6)),
 ()=>stars+circle(391,105,58,gold)+circle(372,90,54,night)+skyline(290,blue,night)+skyline(365,ink,ink)+rect(275,236,61,84,gold)+path('M276 236H336L323 320H288Z',ivory)+person(304,302,.72,night)+line('M112 95V300M80 108H144M80 108Q270 190 540 71M540 50V250M507 72H571',ink,6),
 ()=>sun(430,135,105,gold)+mountains(244,plum)+rect(0,220,640,100,ink)+rep(14,i=>line(`M330 220L${i*86-240} 340`,red,7))+rep(3,i=>rect(160+i*49,136-i*22,23,92,ink)+rep(7,k=>circle(173+i*49+6*k*k,130-i*22-k*14,10+3*k,ivory))),
 ()=>circle(305,146,130,ivory)+place(306,153,0,1.23,bust(ink)+path('M47 -60Q-56 -110 -30 2Q-3 56 -42 126L-128 170Q-171 122 -119 43Q-92 7 -91 -43Q-48 -135 47 -60Z',red)+circle(14,24,11,gold)+circle(14,24,6,ink))+birds(415,87)+leaf(149,327,.96,-38,teal)+leaf(504,332,1.22,46,red),
 ()=>circle(326,151,117,ivory)+rep(3,i=>rep(16,j=>person(j*46-(i%2)*21,143+72*i+23*Math.cos(j*.6+i),.97+.15*i,[teal,blue,ink][i])))+person(321,297,1.85,red),
 ()=>sun(320,140,108,ivory)+mountains(217,teal)+wind(431,129,1.14)+wind(170,152,.63)+wind(535,150,.72)+path('M0 235Q190 188 357 258L640 209V320H0',ink)+birds(198,53),
 ()=>circle(326,157,126,ivory)+path('M320 55L253 302H388Z',ink)+line('M123 147L505 87M145 144L96 227H201L145 144M483 92L430 174H540L483 92',ink,4)+path('M81 223H217Q155 310 81 223M418 171H550Q484 245 418 171',teal)+coin(146,198,25)+coin(484,136,34)+circle(320,116,14,red),
 ()=>circle(396,93,61,red)+mountains(205,mint)+path('M0 176L378 138L660 199V320H0',teal)+rep(12,i=>line(`M347 148Q${175+i*28} 195 ${i*92-295} 341`,i%2?gold:ivory,12))+rep(4,i=>leaf(527,333,1+i*.12,i*27-42,i%2?ink:teal)),
 ()=>stars+circle(330,137,92,gold)+mountains(246,plum)+pines(275,night)+place(318,149,-5,1.2,path('M-115 -44Q-28 -51 4 -5Q28 -42 65 -28L100 -14L58 -11Q35 39 -15 25L-107 75L-52 8Z',ink)+path('M-73 -31Q-9 -39 7 10L-64 -5Z',teal)+circle(49,-19,4,ivory))+leaf(86,334,1.25,15,night),
 ()=>rect(0,0,640,320,night)+rep(8,i=>rep(4,j=>rect(10+i*83,8+j*82,48,54,(i===4&&j===1)?gold:blue)+line(`M${34+i*83} ${8+j*82}v54`,night,2)))+person(366,136,.59,night)+path('M0 320L342 144H391L640 320Z','#efb75933'),
 ()=>sun(407,84,64,ivory)+rect(0,142,640,178,blue)+rep(17,i=>line(`M${i*37%610} ${151+i*9}h${30+i*2}`,mint,2))+fish(179,249,.79,-8,mint)+fish(451,247,1.1,-12,gold)+fish(319,154,1.56,-16,red)+birds(116,57),
 ()=>sun(427,90,64,ivory)+mountains(155,blue)+path('M126 104L213 52L254 73L208 65L182 91L172 82Z',ivory)+mountains(214,teal)+pines(243,teal)+pines(300,ink,1.94)+path('M302 192Q393 228 320 256T406 320H276Q202 280 295 252T302 192Z',gold),
 ()=>circle(324,158,128,ivory)+rep(9,i=>leaf(320,192,.8+.35*Math.sin(i*33)**2,i*40,[teal,ink,mint][i%3]))+place(338,123,17,1,path('M0 0Q-84 -117 -97 -53Q-102 -20 -57 3Q-84 56 -36 43L0 5Q89 91 59 4Q132 -80 63 -67Q24 -55 0 0Z',red)+line('M-4 18L8 -24M1 -4L-10 -25',ink,5)),
 ()=>circle(324,132,111,gold)+rep(3,i=>line(`M0 ${158+i*49}H640`,ivory,6))+place(216,161,12,1,bust(night)+path('M-39 170L27 76L105 -5L137 31L80 168Z',night)+circle(116,5,34,ivory))+group('translate(666 2) scale(-1 1)',place(200,153,5,1,bust(ink)+path('M-32 175L99 24L131 61L81 163Z',ink)+circle(113,31,31,plum))),
 ()=>circle(325,146,111,gold)+place(188,172,-5,1.12,bust(plum))+group('translate(640 0) scale(-1 1)',place(187,167,-6,1.11,bust(teal)))+circle(322,115,49,ivory)+circle(307,105,4,ink)+circle(337,105,4,ink)+line('M299 124Q321 153 345 124',ink,4),
 ()=>stars+circle(318,158,127,rose)+place(280,156,0,1.22,bust(night))+rep(6,i=>line(`M${125+i*9} ${72+i*26}H${275-i*8}l42 38`,mint,3)+circle(125+i*9,72+i*26,6,gold))+star(389,118,2.3,ivory)+star(458,172,1.1,gold)
 ]
 art[19]=()=>rect(0,0,640,320,'#d8cfb8')+
  rep(10,i=>rect(i*72,0,2,320,'#c0b8a7'))+
  path('M0 0H640V44L0 232Z','#284744')+
  rep(5,i=>place(48+i*142,103-i*13,-10,1,
   rect(-65,-60,135,280,'#ede6d3')+rect(-51,-46,106,118,'#abbcb5')+
   place(0,0,0,.42,bust('#31534f'))+rep(8,j=>rect(-51,88+j*12,90-(j%3)*12,3,'#b4ab95'))))+
  place(321,138,9,1.1,rect(-95,-114,203,300,'#172d2a')+rect(-103,-120,202,300,'#faf0d9')+
   rect(-90,-108,176,181,'#b55037')+circle(0,-20,70,'#e7b061')+place(-2,-5,0,.72,bust('#162f30')+
   path('M45 -61Q-35 -118 -37 -19Q-12 39 -41 103L-111 104Q-70 37 -89 -12Q-72 -127 45 -61','#193434'))+
   rep(4,j=>rect(-88,90+j*12,156-j*14,4,'#b4ab95')))+
  path('M0 278L640 192V320H0Z','#183631')+path('M0 275L640 189V195L0 281Z','#42675c')
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" width="640" height="320">${rect(0,0,640,320,sky)}${art[index]()}</svg>`
 const uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 printCache.set(index,uri)
 return uri
}
const printUrls=[
 "https://ourworldindata.org/how-unequal-were-pre-industrial-societies",
 "https://ourworldindata.org/there-is-a-happiness-gap-between-east-and-west-germany",
 "https://ourworldindata.org/internet-history-just-begun",
 "https://ourworldindata.org/children-not-in-school",
 "https://globalvoices.org/2026/09/01/when-the-lights-go-out-in-libyas-cyrenaica/",
 "https://ourworldindata.org/food-ghg-emissions",
 "https://globalvoices.org/2026/11/05/unmarried-chinese-women-are-rewriting-the-marriage-script/",
 "https://ourworldindata.org/which-countries-have-already-passed-peak-population-and-when-will-the-rest-do-so",
 "https://globalvoices.org/2026/06/07/climate-success-stories-a-pleasant-surprise/",
 "https://ourworldindata.org/income-inequality-before-and-after-taxes",
 "https://ourworldindata.org/global-land-for-agriculture",
 "https://globalvoices.org/2026/09/06/what-does-folklore-have-to-say-it-helps-uncover-untold-facets-of-indigenous-stories-overlooked-for-generations/",
 "https://ourworldindata.org/lonely-not-alone",
 "https://ourworldindata.org/rise-of-aquaculture",
 "https://globalvoices.org/2026/08/02/nepals-community-forests-offer-climate-solutions-one-leaf-at-a-time/",
 "https://ourworldindata.org/life-on-earth",
 "https://globalvoices.org/2026/08/31/nigerias-dambe-is-evolving-its-communities-should-not-be-left-behind/",
 "https://ourworldindata.org/collective-pessimism-and-our-inability-to-guess-the-happiness-of-others",
 "https://ourworldindata.org/no-matter-how-you-ask-more-americans-are-negative-than-positive-about-ai"
]
function coverIndex(x){
 const idx=printUrls.indexOf(x.url)
 if(idx>=0&&idx<19)return idx
 if(/hiring/i.test(x.t))return 19
 if(/motherhood|marriage/i.test(x.t))return 6
 if(/walking|caribbean/i.test(x.t))return 14
 if(/wealth|laws?|paralegal/i.test(x.t))return 9
 if(/species/i.test(x.t))return 15
 if(/language/i.test(x.t))return 11
 if(/climate|wind|energy/i.test(x.t))return 8
 if(/education|school|teacher|student/i.test(x.t))return 3
 if(/food|crop|farm|seed/i.test(x.t))return 10
 if(/health|anxiety|mental|care/i.test(x.t))return 17
 if(/\bai\b|digital/i.test(x.t))return 18
 return ({'人文文化':11,'心理行为':12,'经济商业':9,'科技创新':2,'自然环境':14,'医学健康':15,'社会议题':7,'国际':2,'自然科学':15,'教育成长':3,'数据评论':0,'体育文化':7})[x.subject||x.meta?.subject||x.c]??null
}
function cover(x,size){
 const i=coverIndex(x);if(i==null)return ""
 return `<span class="folioPrint print${i} ${size}" aria-hidden="true"><img alt="" src="${editionPrint(i)}" ${size==='mini'?'loading="lazy"':''}></span>`
}
