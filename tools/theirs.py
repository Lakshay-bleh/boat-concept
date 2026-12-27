"""measures the real home page on a phone and a laptop: theirs.py URL OUT"""
import sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    for n,w,h,m in(('phone',390,844,1),('laptop',1366,768,0)):
        c=b.new_context(viewport={'width':w,'height':h},is_mobile=bool(m),has_touch=bool(m));pg=c.new_page();sz=[];pg.on('response',lambda r:sz.append((r.request.resource_type,int(r.headers.get('content-length') or 0),r.url)))
        pg.goto(sys.argv[1],wait_until='domcontentloaded',timeout=45000);pg.wait_for_timeout(6000);pg.screenshot(path=f'{sys.argv[2]}-{n}.png')
        print(n,pg.title(),len(sz),'requests',round(sum(s[1] for s in sz)/1e6,2),'MB',{k:sum(1 for s in sz if s[0]==k) for k in{s[0] for s in sz}})
        print(pg.evaluate("""()=>{const o=[];for(const e of document.querySelectorAll('split-lines,p,h2,h3'))if(/^(Image with text block|Subheading|Use block text)/.test(e.textContent.trim())){const r=e.getBoundingClientRect(),s=getComputedStyle(e);let a=1,q=e;while(q){const z=getComputedStyle(q);a*=+z.opacity;if(z.visibility=='hidden'||z.display=='none')a=0;q=q.parentElement}o.push([e.tagName,e.textContent.trim().slice(0,30),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height),s.color,a])}return JSON.stringify([document.documentElement.scrollHeight,o])}"""))
        y=pg.evaluate("()=>{const e=[...document.querySelectorAll('p')].find(e=>/^Use block text/.test(e.textContent.trim()));if(!e)return 0;e.scrollIntoView({block:'center'});return scrollY}");pg.wait_for_timeout(2000);pg.screenshot(path=f'{sys.argv[2]}-{n}-block.png');print(y)
    b.close()
