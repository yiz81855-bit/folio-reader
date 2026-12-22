import re, json
from bs4 import BeautifulSoup
from urllib.parse import urlsplit
from datetime import datetime
from pathlib import Path
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET
OW='https://ourworldindata.org/'
CC='https://creativecommons.org/licenses/by/4.0/'
def clean(s):return ' '.join(s.split())
def article(raw,category=''):
 s=BeautifulSoup(raw,'html.parser')
 body=s.select_one('article.centered-article-container--article')
 if not body or not s.select_one(f'a[href="{CC}"]'):return
 def meta(key):return s.select_one(f'meta[name=citation_{key}]')['content']
 url=meta('fulltext_html_url')
 if not re.fullmatch(OW.replace('.','[.]')+'[a-z0-9-]+',url):return
 title=meta('title')
 if re.search('hiring|announc|we.re looking|we.ve launched|newsletter|top of the charts|our team|support our work',title,re.I):return
 if re.search('This content is outdated|originally published|republished|all rights reserved|by permission|reproduced with|guest post|©',body.text,re.I):return
 if body.select_one('blockquote,table,iframe:not([src*="ourworldindata.org"]),.article-block__callout'):return
 authors=', '.join(x['content'] for x in s.select('meta[name=citation_author]'))
 if not authors:return
 for node in body.select('a.ref,.footnote-list,.hybrid-link-list,figure,figcaption,script,style'):node.decompose()
 ps=[clean(p.text) for p in body.select('h2.centered-article-header__subtitle,h2.h2-bold,h3.h3-bold,p.article-block__text,.article-block__list li') if not p.find_parent('li') and clean(p.text)]
 if len(ps)<4 or not 220<=len(' '.join(ps).split())<=1130 or any(len(p)>1650 for p in ps):return
 return dict(t=title,m='Our World in Data',url=url,date=meta('publication_date').replace('/','-'),by=authors,license=CC,c=category or '数据评论',kind='feature',daily=True,w=[],english=ps)
def archive(fetch,seen):
 root=ET.fromstring(fetch(OW+'atom.xml'))
 links=[x.findtext('{*}id','') for x in root.findall('{*}entry') if not re.search('hiring|top of the charts',x.findtext('{*}title',''),re.I)]
 for url in [u for u in links if u not in seen and re.fullmatch('https://ourworldindata[.]org/[a-z0-9-]+',u)][:4]:
  try:
   a=article(fetch(url))
   if a and a['url']==url:yield a
  except Exception as e:print('::warning::',url,str(e))
def gvbody(raw):
 s=BeautifulSoup(raw,'html.parser')
 body=s.select_one('.entry-container .entry')
 if not body or not s.select_one('a[href="https://creativecommons.org/licenses/by/3.0/"]'):return
 if body.select_one('blockquote,iframe,table,.twitter-tweet,video,audio'):return
 for node in body.select('.wp-caption,figure,figcaption,script,style,.sharedaddy,.related-posts'):node.decompose()
 return [clean(p.text) for p in body.select('p,h2,h3,h4,li') if not p.find(['p','li']) and clean(p.text) and not clean(p.text).startswith(('Read more:', 'See also:'))]
