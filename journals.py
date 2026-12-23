"""Use publisher-deposited abstracts only where the version of record has CC BY 4.0."""
import json,re,subprocess,html
from datetime import datetime,timezone,timedelta
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urlencode
from time import sleep
journals={'2662-9992':'社会议题','2050-7283':'心理行为','2365-9440':'教育成长','1471-2458':'医学健康','1472-6920':'教育成长'}
license_url='https://creativecommons.org/licenses/by/4.0/'
def today():
 return datetime.now(timezone(timedelta(hours=8))).date().isoformat()
def records(issn,offset=0):
 params=dict(filter='type:journal-article,has-abstract:true,license.url:https://creativecommons.org/licenses/by/4.0',sort='published',order='desc',rows=24,offset=offset,select='DOI,title,abstract,author,license,published,container-title,ISSN,update-to')
 url='https://api.crossref.org/journals/'+issn+'/works?'+urlencode(params)
 raw=subprocess.check_output(['curl','-fsSL','--max-time','24','-A','optionsReader/1.0 (https://github.com/yiz81855-bit/folio-reader)',url])
 return json.loads(raw)['message']['items']
def clean(x):
 return ' '.join(html.unescape(x).replace('\u200b','').split())
def parse(x,issn):
 if issn not in x['ISSN'] or x.get('update-to'):return
 licenses=[l for l in x['license'] if l.get('content-version')=='vor']
 if not licenses or any(l['URL'].rstrip('/')+'/'!=license_url or l['start']['timestamp']>datetime.now(timezone.utc).timestamp()*1000 for l in licenses):return
 doi=x['DOI'].lower()
 if not re.fullmatch(r'10\.(?:1186|1057|1038)/[a-z0-9.-]+',doi):return
 date=datetime(*x['published']['date-parts'][0]).date().isoformat()
 if date>today():return
 title=clean(x['title'][0])
 if re.search(r'[<>]|correction|retract|erratum|protocol|editorial|withdrawn',title,re.I) or len(title)>185:return
 names=[clean(a.get('given','')+' '+(a.get('family') or a.get('name',''))) for a in x['author']]
 if not names or not all(names) or len(names)>16:return
 raw=x['abstract']
 if re.search(r'copyright|©|all rights reserved|reprinted|permission|<jats:(?:fig|table|disp-formula|inline-formula|xref|list)|<mml:',raw,re.I):return
 soup=BeautifulSoup(raw.replace('jats:',''),'html.parser')
 paragraphs=[clean(p.get_text()) for p in soup.find_all('p')]
 if not paragraphs:return
 if len(paragraphs)==1:
  sentences=re.split(r'(?<=[.!?])\s+(?=[A-Z])',paragraphs[0])
  paragraphs=[' '.join(sentences[i:i+2]) for i in range(0,len(sentences),2)]
 body=' '.join(paragraphs)
 if not 120<=len(body.split())<=420 or len(paragraphs)<2 or not all(paragraphs) or len(re.findall(r'\d+',body))>24:return
 return dict(t=title,url='https://doi.org/'+doi,by=', '.join(names),date=date,m=clean(x['container-title'][0]),c=journals[issn],daily=True,w=[],kind='abstract',license=license_url,issn=issn,english=paragraphs)
def candidates(seen,offset=0):
 keys=list(journals)
 i=datetime.now(timezone.utc).toordinal()%len(keys)
 for issn in keys[i:]+keys[:i]:
  try:
   rows=records(issn,offset)
   found=[]
   for item in rows:
    try:
     a=parse(item,issn)
     if a and a['url'] not in seen:found.append(a)
    except (KeyError,IndexError,ValueError,TypeError):continue
   print(issn,len(rows),len(found),flush=True)
   yield found
  except Exception as e:print('::warning::',issn,str(e))
  sleep(1)
