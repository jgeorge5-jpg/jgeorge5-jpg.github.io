from wk import *
U=serve(8811); x,a,d=up()
def rss():
    out=subprocess.run("ps -eo rss,args | grep -i 'WebKitWebProcess' | grep -v grep | awk '{s+=$1} END {print s}'",shell=True,capture_output=True,text=True).stdout.strip(); return int(out or 0)//1024
try:
    d.set_window_size(440,1000); d.get(U); d.execute_script("localStorage.setItem('vigil.1',JSON.stringify({told:true}))"); d.get(U); time.sleep(1); d.find_element(By.CSS_SELECTOR,'#go').click(); time.sleep(3)
    d.execute_script("window.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push('rej '+(e.reason&&e.reason.message||e.reason)));const s=__vigil.S();s.thunder.often=1;s.thunder.moving=false;s.score.track='vigil';__vigil.storm.apply(s);window.__n=0;const k=__vigil.storm.hooks.flash;__vigil.storm.hooks.flash=b=>{__n++;k(b)}")
    t0=time.time(); i=0
    while time.time()-t0<330:
        time.sleep(30); i+=1
        if i%2==0: d.find_element(By.CSS_SELECTOR,'#next').click(); d.execute_script("const s=__vigil.S();s.thunder.often=1;s.thunder.moving=false;__vigil.storm.apply(s)")
        print('webkit',round(time.time()-t0),'s RSS',rss(),'MB strikes',d.execute_script('return __n'),'state',d.execute_script('return __vigil.storm.ctx.state'),'cached',d.execute_script('return __vigil.storm.cache.size'),'loops',d.execute_script("return Object.values(__vigil.storm.loops).filter(l=>l.run).length"),flush=True)
    d.execute_script("let k=0;const t=setInterval(()=>{if(++k>60)return clearInterval(t);__vigil.storm.strike(Object.assign(__vigil.storm.spot(),{cloud:false,dist:300}))},170)"); time.sleep(14); print('webkit after 60 quick taps RSS',rss(),'slabs',d.execute_script('return __vigil.storm.slabs.length'),'rolling',d.execute_script('return __vigil.storm.rolling')); time.sleep(20); print('webkit 20 s later RSS',rss(),'busy',d.execute_script('return __vigil.storm.slabs.filter(s=>s.busy).length'),'state',d.execute_script('return __vigil.storm.ctx.state'))
    print('errors',d.execute_script('return __e'))
finally: down(x,a,d)
