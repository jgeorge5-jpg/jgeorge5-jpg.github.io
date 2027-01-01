from wk import *
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.keys import Keys
import re
U=serve(); T='/home/claude/test/'; x,a,d=up()
FAKE='''Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{addEventListener(){},getUserMedia:async q=>{window.__gum=(window.__gum||0)+1;window.__q=q;const t={readyState:'live',addEventListener(){},getCapabilities:()=>({torch:true}),getSettings:()=>({torch:false}),applyConstraints:async c=>{await new Promise(r=>setTimeout(r,38));(window.__t=window.__t||[]).push([Math.round(performance.now()),c.advanced[0].torch])},stop(){this.readyState='ended'}};return{getVideoTracks:()=>[t],getTracks:()=>[t]}}}});'''
E=lambda s,*q:d.execute_script(s,*q)
W=lambda ms:time.sleep(ms/1000)
def ok(n,v,e=''): print('ok  ' if v else 'FAIL',n,'' if v else e)
def find(css,t=None,nth=0):
    l=[e for e in d.find_elements(By.CSS_SELECTOR,css) if t is None or E("return arguments[0].textContent.trim()",e)==t]; return l[nth] if l else None
def tap(css,t=None,nth=0):
    e=find(css,t,nth); assert e is not None,(css,t); E("arguments[0].scrollIntoView({block:'nearest',inline:'nearest'})",e); W(60); ActionChains(d).move_to_element(e).click().perform()
vis=lambda css:E("const e=document.querySelector(arguments[0]);return !!e&&!!e.getClientRects().length&&getComputedStyle(e).visibility!='hidden'",css)
at=lambda css,n:E("return document.querySelector(arguments[0]).getAttribute(arguments[1])",css,n)
tx=lambda css:E("return document.querySelector(arguments[0]).textContent",css)
shot=lambda n:d.save_screenshot(T+n)
def hit(dist=420,az=-.25,seed=118): E(f"__vigil.storm.strike({{dist:{dist},az:{az},seed:{seed},power:1,cloud:false}})")
WATCH="window.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push('rej '+(e.reason&&e.reason.message||e.reason)));"
errs=[]
try:
    d.set_window_size(440,1000); d.get(U+'app/'); E("localStorage.clear()"); d.get(U+'app/'); W(1200); E(WATCH)
    ok('app page says HTML',tx('#door')=='HTML'); ok('app starts as storm only',E("return __vigil.S().session")=='solo')
    tap('#go'); W(300); ok('first start warns',vis('#ask')); tap('#ask .pale'); W(2600); ok('running',E("return __vigil.storm.on&&__vigil.storm.ctx.state")=='running'); ok('pause icon',at('#go','aria-label')=='Stop the storm')
    E(FAKE); tap('#tcam'); W(900); ok('camera on',at('#tcam','aria-pressed')=='true',tx('#note')); ok('back camera, no microphone',E("return __q.audio===false&&__q.video.facingMode.ideal==='environment'")); E("window.__t=[]"); hit(); W(1600); t=E("return __t"); print('   flash switching',[(p-t[0][0],v) for p,v in t]); ok('flash ends off',t[-1][1] is False)
    tap('#tscr'); ok('screen flash off',at('#tscr','aria-pressed')=='false'); hit(); W(40); ok('no white when off',float(E("return document.getElementById('white').style.opacity||0"))==0); tap('#tscr')
    tap('#tout'); W(300); ok('lights out',vis('#dark')); shot('x3.png'); hit(160); W(25); shot('x4.png'); W(5200); shot('x6.png')
    c=ActionChains(d); c.move_by_offset(1,1); m=find('#dark'); ActionChains(d).move_to_element(m).click_and_hold().pause(.3).release().perform(); ok('a short touch keeps it dark',vis('#dark')); ActionChains(d).move_to_element(m).click_and_hold().pause(1.2).perform(); ok('holding brings it back',not vis('#dark')); ActionChains(d).release().perform()
    tap('#next'); W(300); ok('next place',tx('#sname')=='The cave'); W(1500); hit(1500,-.1,31); W(40); shot('x7.png'); ok('cave loops run',E("return ['cave','falls','roost','rain-cavemouth'].every(k=>__vigil.storm.loops[k]&&__vigil.storm.loops[k].run&&__vigil.storm.loops[k].buf)"),E("return JSON.stringify(Object.values(__vigil.storm.loops).map(l=>[l.name,l.run,!!l.buf]))"))
    E("__vigil.storm.bats(true)"); W(2000); shot('x8.png')
    for i,n in enumerate(['manor','cape','cathedral','safehouse','black','dead']): tap('#next'); W(900); hit(1200,-.15,52+i); W(30); shot(f'xp{i}.png')
    ok('all eight places',E("return __vigil.S().scene")=='dead',E("return __vigil.S().scene"))
    tap('#bmix'); W(300); E('arguments[0].click()',find('#tabs button','Music')); W(300)
    for n,k in (('Vigil','vigil'),('Cavern','cavern'),('Pursuit','pursuit'),('Manor','manor')): tap('#body button[role=radio] div div',n); W(2600); ok('music '+n,E("return __vigil.storm.trk")==k,E("return __vigil.storm.trk"))
    tap('#body button[role=radio] div div','No music'); W(400); ok('music off',E("return !__vigil.storm.trk")); E('arguments[0].click()',find('#tabs button','Saved')); W(200); find('#mixname').send_keys('Shower'); tap('#body button','Save'); W(200); ok('mix saved',find('#body button','Shower') is not None); E('arguments[0].click()',find('#tabs button','Lightning')); W(200); tap('#body button','Soft'); ok('soft picked',E("return __vigil.S().flash.style")=='soft'); tap('#close'); W(500)
    E("window.__t=[]"); hit(); W(900); print('   soft switching',[v for _,v in E("return __t")])
    tap('#btime'); W(200); tap('#ask button','10 min'); W(100); ok('timer',tx('#btime')=='10 min',tx('#btime')); errs+=E("return __e")
    tap('#door'); W(1700); E(WATCH); ok('goes to the HTML page',E("return document.documentElement.dataset.mode")=='html',d.current_url); ok('link is cleaned','?' not in d.current_url,d.current_url); ok('same place came along',tx('#sname')=='Dead of night',tx('#sname')); ok('HTML plays over music',E("return __vigil.S().session")=='mix'); tap('#go'); W(2500); ok('HTML page runs',E("return __vigil.storm.on")); tap('#door'); W(300); shot('xd.png'); d.find_element(By.TAG_NAME,'body').send_keys(Keys.ESCAPE); W(300)
    if vis('#ask'): E("document.getElementById('ask').close()")
    E("__vigil.storm.ctx.suspend()"); W(2200); ok('over music it comes back by itself',E("return __vigil.storm.ctx.state")=='running',E("return __vigil.storm.ctx.state"))
    tap('#go'); W(2200); ok('stops',E("return __vigil.storm.ctx.state")=='suspended',E("return __vigil.storm.ctx.state")); errs+=E("return __e")
    print('errors',errs)
finally: down(x,a,d)
