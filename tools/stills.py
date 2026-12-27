"""pictures for the still version and the share card, taken from the page itself: stills.py URL"""
import sys,io,os
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1366,'height':768});pg.goto(sys.argv[1]);pg.wait_for_timeout(3500)
    S={};pg.add_style_tag(content='.top,.banner,.cap,.real,.vol{display:none!important}')
    for n,v in{'boom':.12,'stay':1.44,'hmm':2.9,'jump':3.1,'sorry':4.86,'ear':5.66,'sturdy':6.66,'loud':7.3,'cut':8.42,'song':9.86}.items():
        pg.evaluate(f'__go({v-.03})');pg.wait_for_timeout(500);pg.evaluate(f'__go({v})');pg.wait_for_timeout(700 if n=='jump' else 1500);im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');S[n]=im
        if n=='boom':w=im.resize((1200,675));w.crop((0,22,1200,652)).save(R+'/share.jpg',quality=86)
    b.close()
for n,im in S.items():im.save(f'{R}/src/still/{n}.webp',quality=80,method=6);print(n,os.path.getsize(f'{R}/src/still/{n}.webp'))
