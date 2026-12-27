"""plays the page like a visitor: check.py URL OUTDIR toy|phone|fps1|fps2|fps3|still"""
import sys
from playwright.sync_api import sync_playwright
U,O,PART=sys.argv[1],sys.argv[2],sys.argv[3]
ARGS=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=user-gesture-required']
fps=lambda pg:pg.evaluate("new Promise(r=>{const a=__fr,t=performance.now();setTimeout(()=>r(Math.round((__fr-a)/(performance.now()-t)*1000)),1300)})")
ST=lambda pg:pg.evaluate('__st()')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=ARGS);E=[]
    def new(w,h,m=0,**k):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=bool(m),is_mobile=bool(m),device_scale_factor=3 if m else 1,**k);pg=c.new_page();pg.on('console',lambda q:q.type in('error','warning') and E.append(q.text[:300]));pg.on('pageerror',lambda e:E.append(str(e)[:300]));return pg
    if PART=='toy':
        pg=new(1366,768);R=[];pg.on('request',lambda r:R.append(r.url));pg.goto(U);pg.wait_for_timeout(2500)
        print('GPU',pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})()"))
        snd=lambda:pg.inner_text('#snd');a=[snd()];pg.mouse.click(683,400);pg.wait_for_timeout(200);a.append(snd());pg.click('#snd');a.append(snd());pg.keyboard.press('m');a.append(snd());pg.keyboard.press('m');pg.wait_for_timeout(300);a.append(snd());pg.keyboard.press('m');print('sound: load, page click, button, M, M, M:',a[:5],snd())
        pg.evaluate('__go(2.4)');pg.wait_for_timeout(1800);y=pg.evaluate('scrollY');pg.screenshot(path=O+'/sand0.png');pg.mouse.move(400,400);pg.mouse.down();pg.mouse.move(900,420,steps=12);pg.wait_for_timeout(1200);pg.mouse.up();print('sand drag tune',ST(pg)['tune'],'scrolled',pg.evaluate('scrollY')-y);pg.screenshot(path=O+'/sand1.png');pg.keyboard.press('ArrowLeft');pg.keyboard.press('ArrowLeft');pg.wait_for_timeout(500);print('after two lefts',ST(pg)['tune'])
        pg.click('nav [data-go]');pg.wait_for_timeout(1500);n=ST(pg)['jumps'];pg.mouse.click(600,400);pg.wait_for_timeout(1000);print('click jumps',n,'->',ST(pg)['jumps']);pg.mouse.move(700,400);pg.mouse.down();pg.wait_for_timeout(1700);pg.screenshot(path=O+'/hold.png');pg.wait_for_timeout(1300);pg.mouse.up();print('hold:',ST(pg),pg.inner_text('#hits'));pg.wait_for_timeout(1000);pg.keyboard.press('b');pg.wait_for_timeout(300);print('key b',ST(pg)['jumps'])
        y=pg.evaluate('scrollY');pg.keyboard.press('PageDown');pg.wait_for_timeout(600);print('PageDown moves',pg.evaluate('scrollY')-y)
        f=[]
        for i in range(8):pg.keyboard.press('Tab');f.append(pg.evaluate("document.activeElement.textContent.trim().slice(0,18)"))
        print('tab order',f)
        pg.evaluate('__go(9.9)');pg.wait_for_timeout(900);pg.evaluate('__go(.1)');pg.wait_for_timeout(1200);print('back to top, s',ST(pg)['s'],'vol',ST(pg)['vol'])
        pg.set_viewport_size({'width':820,'height':1100});pg.wait_for_timeout(1500);pg.evaluate('__go(4.85)');pg.wait_for_timeout(1500);pg.screenshot(path=O+'/tablet.png')
        print('overflow',pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'| other hosts',[r for r in R if not r.startswith('/'.join(U.split('/')[:3])) and not r.startswith(('data:','blob:'))])
    if PART=='phone':
        pg=new(390,844,1);pg.goto(U);pg.wait_for_timeout(2500);cd=pg.context.new_cdp_session(pg)
        def touch(P,hold=0):
            cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':P[0][0],'y':P[0][1]}]})
            for x,y in P[1:]:cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]});pg.wait_for_timeout(16)
            pg.wait_for_timeout(hold);cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(700)
        go=lambda v:(pg.evaluate(f'__go({v})'),pg.wait_for_timeout(1500));Y=lambda:pg.evaluate('scrollY')
        go(2.4);y=Y();touch([(80+i*10,420) for i in range(22)]);print('sand swipe tune',ST(pg)['tune'],'scrolled',Y()-y)
        go(3.4);y=Y();n=ST(pg)['jumps'];touch([(200,450)]);print('tap jumps',n,ST(pg)['jumps'],'scrolled',Y()-y);touch([(200,450)],1500);print('hold',ST(pg)['hits'],pg.inner_text('#hits'))
        for v in(2.4,3.4):go(v);y=Y();touch([(200,600-i*14) for i in range(20)]);print('up-swipe at',v,'scrolled',Y()-y)
        print('overflow',pg.evaluate('document.documentElement.scrollWidth-innerWidth'));pg.screenshot(path=O+'/phone.png')
    if PART.startswith('fps'):
        w,h,m=[(1366,768,0),(1920,1080,0),(390,844,1)][int(PART[3])-1];pg=new(w,h,m);pg.goto(U);pg.wait_for_timeout(3000);r=[]
        for v in[.2,.6,1.3,1.7,1.9,2.3,2.8,3.15,3.6,4.5,4.8,5.3,5.95,6.2,6.6,7.05,7.3,7.8,8.4,8.8,9.4,9.8]:pg.evaluate(f'__go({v})');pg.wait_for_timeout(450);r.append(fps(pg))
        print(w,h,'fps',r,'pixel ratio',ST(pg)['dpr'])
    if PART=='still':
        pg=new(1366,768,reduced_motion='reduce');pg.goto(U);pg.wait_for_timeout(1200);print('reduced motion, live?',pg.evaluate("document.documentElement.classList.contains('live')"))
        pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");pg.wait_for_timeout(900);pg.screenshot(path=O+'/still.png',full_page=True)
        pg=new(390,844,1);pg.goto(U+('&' if '?' in U else '?')+'still');pg.wait_for_timeout(1200);print('?still on phone, live?',pg.evaluate("document.documentElement.classList.contains('live')"),'overflow',pg.evaluate('document.documentElement.scrollWidth-innerWidth'));pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");pg.wait_for_timeout(900);pg.screenshot(path=O+'/still-phone.png',full_page=True)
    print('errors',E[:6]);b.close()
