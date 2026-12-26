from pathlib import Path
import re,html,json,subprocess,concurrent.futures,xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit,urlunsplit,urljoin

# Public news indexes only. Never request article bodies.
sections={'WHO News':'/news/item/', 'Harvard Health Publishing':'/blog/',
          'National Geographic':'/article/', 'Scientific American Mind':'/article/'}
def headlines(raw, name, feed):
    from bs4 import BeautifulSoup
    root=ET.Element('rss')
    for a in BeautifulSoup(raw,'html.parser').select('a[href]'):
        url=urljoin('https://'+feed,a['href'])
        if sections[name] not in urlsplit(url).path:continue
        h=a.select_one('h2,h3,.heading')
        if not h and name!='National Geographic':continue
        title=(h or a).get_text(' ',strip=True)
        if len(title)<16 or title.lower().startswith(('read more','subscribe','sign up')):continue
        item=ET.SubElement(root,'item')
        ET.SubElement(item,'title').text=title
        ET.SubElement(item,'link').text=url
        dt=a.select_one('time,.timestamp')
        if dt:
            value=dt.get('datetime',dt.get_text(strip=True))
            for fmt in ['%d %B %Y','%B %d, %Y','%Y-%m-%d']:
                try:
                    date=datetime.strptime(value,fmt).date().isoformat()
                    ET.SubElement(item,'pubDate').text=date
                    break
                except ValueError:pass
    return root

def check(line):
    tag,name,domains,feed=line.split('|')
    try:
        raw=subprocess.run(['curl','-fsSL','--proto','=https','--retry','1','--max-time','15','--max-filesize','7000000','https://'+feed],capture_output=True,timeout=38)
        if raw.returncode: raise ValueError(raw.stderr.decode(errors='ignore')[:90])
        doc=headlines(raw.stdout,name,feed) if name in sections else ET.fromstring(re.sub(rb'<\?xml\s[^?]*\?>',b'',raw.stdout).strip())
        rows=[];seen=set()
        for el in doc.findall('.//{*}item')+doc.findall('.//{*}entry'):
            text=lambda k:(el.findtext('{*}'+k) or '').strip()
            t=' '.join(html.unescape(re.sub(r'<[^>]+>','',text('title'))).split())
            u=text('link') or next((l.get('href','') for l in el.findall('{*}link') if l.get('rel','alternate')=='alternate'),'')
            p=urlsplit(u)
            if not t or p.scheme not in ('https','http') or not any((p.hostname or '')==d or (p.hostname or '').endswith('.'+d) for d in domains.split(',')):continue
            url=urlunsplit(('https',p.netloc,p.path,'',''))
            if name=='The Public Domain Review' and not p.path.startswith(('/essay/','/collection/')):continue
            if len(p.path)<3 or url in seen:continue
            d=text('pubDate') or text('published') or text('date')
            try:d=parsedate_to_datetime(d).date().isoformat()
            except Exception:d=d[:10] if re.match(r'^\d{4}-\d\d-\d\d',d) else ''
            research=name in ['The Lancet','The New England Journal of Medicine','JAMA','Nature','The BMJ'] and not re.search(r'/articles/d41586|/news/|/comment/|/opinion/|/editorial',url)
            rows.append(['研究期刊' if research else tag,t,url,d]);seen.add(url)
            if len(rows)>=14:break
        if not rows:raise ValueError('no publisher links')
        return name,rows,''
    except Exception as e:return name,[],str(e)[:100]
if __name__=='__main__':
    f=Path('catalog.json')
    data=json.loads(f.read_text('utf8')) if f.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        for name,rows,error in pool.map(check,Path('sources.tsv').read_text('utf-8-sig').splitlines()):
            entry=data.setdefault(name,{})
            if rows:entry.update(rows=rows,date=datetime.now(timezone.utc).isoformat())
            entry['ok']=bool(rows)
            entry['status']='OK' if rows else (re.search('error: [0-9]+',error)[0] if 'error: ' in error and re.search('error: [0-9]+',error) else 'connection or invalid feed')
            print(name,len(rows),error.strip())
    f.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n','utf8')
