import re,json,subprocess
from pathlib import Path
import spacy
nlp=spacy.load("en_core_web_sm",disable=["ner"])
def span(ts):
 ts=sorted(ts,key=lambda t:t.i)
 if not ts:return ''
 return ''.join(t.text_with_ws if i==0 or t.i==ts[i-1].i+1 else '… '+t.text_with_ws for i,t in enumerate(ts)).strip().strip(',;')
clauses={'relcl':'定语从句','advcl':'状语从句','ccomp':'内容从句','xcomp':'非限定补语','acl':'后置修饰','csubj':'主语从句','appos':'同位语','parataxis':'插入或并列成分'}
def phrase(t):
 yield t
 for c in t.children:
  if c.dep_ not in {*clauses,'punct','prep','agent'}:yield from phrase(c)
def analyze(s,retry=True):
 root=s.root
 parts=[];extra=[]
 def add(label,words):
  v=span(words)
  if v:parts.append([label,v])
 subjects=[t for t in root.children if t.dep_ in ('nsubj','nsubjpass','expl')]
 for t in subjects:add('主语' if t.dep_!='expl' else '引导词',phrase(t))
 if root.pos_ in ['VERB','AUX']:
  add('谓语',[root]+[t for t in root.children if t.dep_ in ['aux','auxpass','neg','prt']])
 for t in root.children:
  if t.dep_ in ['dobj','dative','attr','acomp','oprd']:
   add({'dobj':'宾语','dative':'间接宾语','oprd':'宾补'}.get(t.dep_,'表语'),phrase(t))
 for t in s:
  kind=clauses.get(t.dep_)
  if t.dep_=='conj' and t.pos_=='VERB':kind='并列谓语'
  if t.dep_=='prep' and t.head==root:kind='介词短语'
  if not kind:continue
  if t.dep_=='advcl' and not any(x.dep_.startswith('nsubj') for x in t.children):kind='状语成分'
  body=span(t.subtree)
  if len(body.split())<2:continue
  cue={'relcl':'修饰名词','acl':'修饰','advcl':'补充说明','ccomp':'说明具体内容','xcomp':'补充动作或状态','appos':'解释','conj':'与之并列','prep':'补充说明'}.get(t.dep_,'关联')
  extra.append([kind,body,cue+' · '+t.head.text])
 if any(t.dep_=='auxpass' for t in root.children):extra.insert(0,['被动语态',next((v for k,v in parts if k=='谓语'),root.text),'主语是动作的承受者'])
 if retry and len(parts)<2:
  lead=re.match(r'^(?:Also, )?(?:[Ii]n|[Aa]fter|[Ff]rom|[Dd]uring|[Aa]t) [^,]{2,55}, ',s.text)
  if lead:
   tail=nlp(s.text[lead.end():])[:]
   _,core,mods=analyze(tail,False)
   if len(core)>=2 and core[0][0]=='主语':
    return [s.text.strip(),core,[['句首状语',lead[0].strip(', '),'补充背景']]+mods]
 return [s.text.strip(),parts,extra]
seed=json.loads(subprocess.check_output(['node','-e',"eval(require('fs').readFileSync('data.js','utf8')+';console.log(JSON.stringify(seed))')"],text=True,encoding='utf8'))
articles=json.loads(Path('daily.json').read_text(encoding='utf8'))['articles']
out={}
forms={}
for key,a in list(enumerate(seed))+[(-1-i,a) for i,a in enumerate(articles)]:
 docs=list(nlp.pipe([p[0] for p in a["p"]]))
 forms[key]=[{len(doc.text[:t.idx].encode("utf-16-le"))//2:t.lemma_.lower() for t in doc if t.is_alpha} for doc in docs]
 out[key]=[[analyze(s) for s in doc.sents if s.text.strip()] for doc in docs]
 assert all(out[key]) and len(out[key])==len(a['p'])
print('Analyzed',sum(len(p) for a in out.values() for p in a),'sentences')
Path('syntax.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf8')


Path("forms.json").write_text(json.dumps(forms),encoding="utf8")
