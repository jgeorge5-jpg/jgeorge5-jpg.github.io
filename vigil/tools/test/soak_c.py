import sys,subprocess,time; sys.path.insert(0,'/home/claude/test'); from srv import *; from playwright.sync_api import sync_playwright
U=serve(8812); E=[]
def rss(): return int(subprocess.run("ps -eo rss,args | grep -i 'type=renderer' | grep -v grep | awk '{s+=$1} END {print s}'",shell=True,capture_output=True,text=True).stdout.strip() or 0)//1024
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS+['--enable-precise-memory-info']); g=b.new_page(viewport={'width':440,'height':956}); g.on('pageerror',lambda e:E.append(str(e))); g.add_init_script("localStorage.setItem('vigil.1',JSON.stringify({told:true}))"); g.goto(U); g.click('#go'); g.wait_for_timeout(3000)
    g.evaluate("()=>{const s=__vigil.S();s.thunder.often=1;s.thunder.moving=false;s.score.track='pursuit';__vigil.storm.apply(s);window.__n=0;const k=__vigil.storm.hooks.flash;__vigil.storm.hooks.flash=b=>{__n++;k(b)}}"); t0=time.time(); i=0
    while time.time()-t0<330:
        g.wait_for_timeout(30000); i+=1
        if i%2==0: g.click('#next'); g.evaluate("()=>{const s=__vigil.S();s.thunder.often=1;s.thunder.moving=false;__vigil.storm.apply(s)}")
        print('chrome',round(time.time()-t0),'s RSS',rss(),'MB heap',round(g.evaluate('performance.memory.usedJSHeapSize')/1e6),'strikes',g.evaluate('__n'),g.evaluate('__vigil.storm.ctx.state'),'cached',g.evaluate('__vigil.storm.cache.size'),flush=True)
    g.evaluate("()=>{let k=0;const t=setInterval(()=>{if(++k>60)return clearInterval(t);__vigil.storm.strike(Object.assign(__vigil.storm.spot(),{cloud:false,dist:300}))},170)}"); g.wait_for_timeout(14000); print('chrome after 60 quick taps RSS',rss(),'slabs',g.evaluate('__vigil.storm.slabs.length')); g.wait_for_timeout(20000); print('chrome 20 s later RSS',rss(),'busy',g.evaluate('__vigil.storm.slabs.filter(s=>s.busy).length'))
    print('errors',E); b.close()
