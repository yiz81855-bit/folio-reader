import json, re, html, os, hashlib, zipfile, sys, subprocess
from pathlib import Path
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
import ctranslate2 as ct, sentencepiece as sp

sources=[
 ('BBC Technology', 'bbc.co.uk', 'https://feeds.bbci.co.uk/news/technology/rss.xml', '科技'),
 ('NPR Health', 'npr.org', 'https://feeds.npr.org/1128/rss.xml', '健康'),
 ('Scientific American', 'scientificamerican.com', 'https://www.scientificamerican.com/platform/syndication/rss/', '科学'),
 ('Guardian Education', 'theguardian.com', 'https://www.theguardian.com/education/rss', '教育'),
 ('Guardian Business', 'theguardian.com', 'https://www.theguardian.com/business/rss', '商业'),

 ("Global Voices","globalvoices.org","https://globalvoices.org/feed/","国际"),
 ("ScienceDaily","sciencedaily.com","https://www.sciencedaily.com/rss/top/science.xml","科学"),
 ("NASA","nasa.gov","https://www.nasa.gov/feed/","太空")]
def fetch(url):
 return subprocess.check_output(["curl","-fsSL","--retry","2","--max-time","50","--proto","=https",url])
def text(s):return " ".join(s.split())
def parse(item):
 soup=BeautifulSoup(item.findtext("{*}encoded") or "", "html.parser")
 credits=soup.select_one(".gv-rss-footer")
 if not credits or not soup.select_one(".originally-published a[href^='https://globalvoices.org/']"):return
 by=text(credits.get_text(" ",strip=True))
 if not by or "Written by" not in by:return
 for node in soup.select(".gv-rss-footer,.originally-published,.wp-caption,figure,script,style,iframe,.twitter-tweet,.instagram-media,video,audio,figcaption,script"):
  node.decompose()
 raw=soup.get_text(" ",strip=True)
 if re.search(r"republish|reprint|originally (?:written|published|appeared|posted)|first (?:published|appeared)|permission|copyright|creative commons|all rights reserved|partnering with|in partnership|syndicat|courtesy of|©|reproduced|translated from|originally on|published by|originally reported|original version|adapted from",raw,re.I):return
 if re.search(r"press|media|O Joio|Observatory|newsroom|editorial team",by,re.I):return
 for quote in soup.select("blockquote"):quote.decompose()
 ps=[text(node.get_text()) for node in soup.select('p,h2,h3,h4,li') if not node.find(['p','li'])]
 ps=[s for s in ps if s and not s.startswith(("Read more:", "See also:"))]

 if len(ps)<4 or not 1300<len(" ".join(ps))<14500 or any(len(p)>2500 for p in ps):return
 return by,ps
def engine():
 path=Path(os.environ.get("ARGOS_ZIP","en-zh.zip"))
 if not path.exists():path.write_bytes(fetch("https://argos-net.com/v1/translate-en_zh-1_9.argosmodel"))
 if hashlib.sha256(path.read_bytes()).hexdigest()!="433e7c4f034d87fbe2353161e05f18646d7999452f801a4e1f0378522b9850ab":raise ValueError("model checksum")
 with zipfile.ZipFile(path) as z:z.extractall("model-cache")
 root="model-cache/translate-en_zh-1_9/"
 tok=sp.SentencePieceProcessor(model_file=root+"sentencepiece.model")
 model=ct.Translator(root+"model",device="cpu",compute_type="int8",intra_threads=3)
 def translate(lines):
  ids=[]; batches=[]; result=[""]*len(lines)
  for i,line in enumerate(lines):
   for sentence in re.split(r'(?<!\be\.g)(?<!\bi\.e)(?<!\bvs)(?<!\bMr)(?<!\bMs)(?<!\bDr)(?<=[.!?])\s+(?=[A-Z“"])',line):
    words=sentence.split()
    for j in range(0,len(words),70):
     tokens=tok.encode(" ".join(words[j:j+70]),out_type=str)
     if len(tokens)>400:raise ValueError("oversize")
     batches.append(tokens);ids.append(i)
  outs=model.translate_batch(batches,max_batch_size=8,beam_size=3,max_decoding_length=320,repetition_penalty=1.08)
  for i,out in zip(ids,outs):
   hyp=out.hypotheses[0]
   if len(hyp)>=319:raise ValueError("translation truncated")
   result[i]+="".join(hyp).replace("▁"," ").strip()
   result[i]=re.sub(r'\s*\(原始内容存档于[\d-]+\)\.?\s*','',result[i])
   result[i]=re.sub(r'\(英语:[^)]+\)','',result[i]).replace('(例如。','（例如 ')
  if any(not p or re.search(r'(.{3,15})\1{5}',p) for p in result) or not re.search('[一-鿿]',result[0]+result[1]):raise ValueError("translation failed")
  return result
 return translate
def run():
 f=Path("daily.json")
 data=json.loads(f.read_text("utf8")) if f.exists() else {"articles":[],"feeds":{}}
 seen={x['url'] for x in data["articles"]};pool=[];ok=0
 for name,host,url,tag in sources:
  try:
   rows=[]
   for item in ET.fromstring(fetch(url)).findall(".//item"):
    link=item.findtext("link","").strip();u=urlsplit(link)
    if u.scheme!="https" or not u.hostname or not (u.hostname==host or u.hostname.endswith("."+host)):continue
    title=text(html.unescape(item.findtext("title","")))
    if not title:continue
    try:date=parsedate_to_datetime(item.findtext("pubDate")).date().isoformat()
    except (ValueError,TypeError):continue
    if any(r[2]==link for r in rows):continue
    rows.append([tag,title,link,date])
    if name=="Global Voices" and link not in seen:
     content=parse(item)
     if content:pool.append((link,title,date,*content))
   if not rows:raise ValueError("no articles")
   data["feeds"][name]={"date":datetime.now(timezone.utc).isoformat(),"rows":rows[:15]}
   print(name,len(rows));ok+=1
  except Exception as e:print("::warning::",name,str(e))
 import journals
 day=journals.today()
 added=0
 # Scheduled and manual retries share one daily batch.
 if not any(a.get('added')==day for a in data['articles']):
  def insert(a):
   nonlocal added
   title=lambda s:re.sub('[^a-z0-9]','',s.lower())
   if a['url'] in seen or any(title(b['t'])==title(a['t']) for b in data['articles']):return False
   if not all(re.search('[一-鿿]',zh) for en,zh in a['p'] if len(en.split())>8):return False
   data['articles'].append(dict(a,added=day))
   seen.add(a['url']);added+=1
   return True
  tr=None
  def translate(a):
   nonlocal tr
   try:
    if tr is None:tr=engine()
    en=a.pop('english')
    zh=tr([a['t'],*en])
    if re.search(r'\bAI\b',a['t']):zh=[s.replace('大赦国际','人工智能') for s in zh]
    if not re.search('[一-鿿]',zh[0]):return False
    return insert(dict(a,z=zh[0],p=list(zip(en,zh[1:]))))
   except Exception as e:print('::warning::',e);return False
  import features
  def retrieve(url):
   return subprocess.check_output(['curl','-fsSL','--max-time','16','--proto','=https',url]).decode('utf8')
  def reports(candidates):
   valid=[]
   for link,title,date,by,ps in candidates:
    n=len(' '.join(ps).split())
    if not 280<=n<=1050 or link in seen:continue
    if re.search(r'Q&A|^Support Global Voices|Spotlight:|podcast|photo essay|weekly roundup|newsletter',title,re.I):continue
    if re.search(r'Guest Contributor|Translated by|Organization|Movement|Foundation',by,re.I):continue
    if re.search(r'photo essay|republished|creative commons|permission|courtesy of|originally published',' '.join(ps),re.I):continue
    valid.append((abs(n-525),link,title,date,by,ps))
   for _,link,title,date,by,ps in sorted(valid)[:4]:
    try:
     if not re.fullmatch(r'https://globalvoices\.org/\d{4}/\d\d/\d\d/[a-zA-Z0-9%_-]+/',link):continue
     body=features.gvbody(retrieve(link))
     if body and body in (ps,ps[1:]):
      yield dict(t=title,url=link,by=by,date=date,english=ps,m='Global Voices',c='国际',kind='feature',license='https://creativecommons.org/licenses/by/3.0/',w=[],daily=True)
    except Exception as e:print('::warning::',str(e))
  for story in reports(pool):
   if translate(story):break
  try:
   for story in features.archive(retrieve,seen):
    if translate(story):break
  except Exception as e:print('::warning::OWID',str(e))
  if not added:
   for offset in range(2):
    try:
     page=2+(datetime.now(timezone.utc).toordinal()+offset)%45
     older=[]
     for item in ET.fromstring(retrieve('https://globalvoices.org/feed/?paged='+str(page))).findall('.//item'):
      content=parse(item)
      if content:older.append((item.findtext('link'),text(html.unescape(item.findtext('title'))),parsedate_to_datetime(item.findtext('pubDate')).date().isoformat(),*content))
     if any(translate(a) for a in reports(older)):break
    except Exception as e:print('::warning::GV archive',str(e))
  # Never use abstracts to fill a missing feature slot.


  if added==1 and datetime.fromisoformat(day).weekday()==6:
   for group in journals.candidates(seen):
    if any(translate(a) for a in group[:2]):break
  if not added:print('::warning::No eligible new reading today')
 if not ok and not added:print('::warning::Using cached feeds')
 print("added",added)

 f.write_text(json.dumps(data,ensure_ascii=False,indent=1),encoding="utf8")
if __name__=="__main__":run()


