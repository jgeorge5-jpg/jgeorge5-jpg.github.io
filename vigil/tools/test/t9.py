# every main control with a real finger: touch events, and sound allowed only after a finished tap
import sys; sys.path.insert(0,'/home/claude/test'); from srv import *; from playwright.sync_api import sync_playwright
U=serve(8815); E=[]; ok=lambda n,v,x='':print('ok  ' if v else 'FAIL',n,x if not v else '')
FAKE='''navigator.mediaDevices.getUserMedia=async q=>{const t={readyState:'live',getCapabilities:()=>({torch:true}),getSettings:()=>({torch:false}),applyConstraints:async c=>{await new Promise(r=>setTimeout(r,38));(window.__t=window.__t||[]).push(c.advanced[0].torch)},stop(){this.readyState='ended'}};return{getVideoTracks:()=>[t]}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); 
    def new(told):
        c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda e:E.append(str(e)))
        if told: g.add_init_script("if(!localStorage.getItem('vigil.1'))localStorage.setItem('vigil.1',JSON.stringify({told:true}))")
        g.goto(U+'app/'); g.wait_for_timeout(900); return g,c.new_cdp_session(g)
    st=lambda g:g.evaluate("__vigil.storm.ctx?__vigil.storm.ctx.state:'none'")
    # first visit, starting from the sky
    g,d=new(False); g.touchscreen.tap(220,300); g.wait_for_timeout(500); ok('first tap on the sky shows the warning and it stays',g.is_visible('#ask')); g.tap('#ask >> text="Start the storm"'); g.wait_for_timeout(2500); ok('storm runs after one tap on Start',st(g)=='running',st(g)); ok('warning gone',not g.is_visible('#ask'))
    n=g.evaluate("window.__n=0;const k=__vigil.storm.hooks.flash;__vigil.storm.hooks.flash=b=>{__n++;k(b)};0"); g.touchscreen.tap(120,250); g.wait_for_timeout(200); ok('a tap on the sky strikes once',g.evaluate('__n')==1,g.evaluate('__n'))
    # second visit: straight from the sky
    g,d=new(True); g.touchscreen.tap(220,300); g.wait_for_timeout(2500); ok('next time one tap on the sky starts the sound',st(g)=='running',st(g)); ok('play button agrees',g.get_attribute('#go','aria-label')=='Stop the storm'); g.tap('#go'); g.wait_for_timeout(2000); ok('one tap stops it',st(g)=='suspended',st(g)); g.tap('#go'); g.wait_for_timeout(1500); ok('one tap starts it again',st(g)=='running',st(g))
    g.evaluate(FAKE); g.tap('#tcam'); g.wait_for_timeout(700); ok('camera flash on',g.get_attribute('#tcam','aria-pressed')=='true'); g.tap('#tscr'); ok('screen flash off',g.get_attribute('#tscr','aria-pressed')=='false'); g.tap('#tscr'); ok('screen flash on',g.get_attribute('#tscr','aria-pressed')=='true')
    g.tap('#next'); g.wait_for_timeout(200); ok('next place, once',g.inner_text('#sname')=='The cave',g.inner_text('#sname'))
    def swipe(x0,x1,y): 
        d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
        for i in range(1,6): d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/5,'y':y}]}); g.wait_for_timeout(16)
        d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    y=g.evaluate("(()=>{const r=document.getElementById('sname').getBoundingClientRect();return r.top+r.height/2})()"); swipe(260,90,y); g.wait_for_timeout(300); ok('swipe on the name changes place',g.inner_text('#sname')=='Manor window',g.inner_text('#sname'))
    g.tap('#bmix'); g.wait_for_timeout(700); ok('mixer opens and stays open',g.evaluate("document.getElementById('sheet').classList.contains('open')")); g.tap('#tabs >> text=Rain'); g.wait_for_timeout(300)
    r=g.evaluate("(()=>{const r=document.querySelector('#body input[type=range]').getBoundingClientRect();return [r.left,r.top+r.height/2,r.width]})()"); d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r[0]+r[2]*.7,'y':r[1]}]}); [ (d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':r[0]+r[2]*(.7-.1*i),'y':r[1]}]}),g.wait_for_timeout(16)) for i in range(1,5)]; d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(200); v=g.evaluate("__vigil.S().rain.vol"); ok('rain slider follows a finger',.2<v<.4,v)
    sw=g.locator('#body button[role=switch]').nth(2); a=sw.get_attribute('aria-checked'); sw.scroll_into_view_if_needed(); g.wait_for_timeout(150); sw.tap(); g.wait_for_timeout(200); ok('a rain type switches once',g.locator('#body button[role=switch]').nth(2).get_attribute('aria-checked')!=a)
    t0=g.evaluate("document.getElementById('body').scrollTop"); [0]; d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':800}]}); [ (d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':200,'y':800-60*i}]}),g.wait_for_timeout(16)) for i in range(1,8)]; d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(500); ok('the mixer scrolls with a finger',g.evaluate("document.getElementById('body').scrollTop")!=t0 or g.evaluate("document.getElementById('body').scrollHeight<=document.getElementById('body').clientHeight"))
    g.tap('#close'); g.wait_for_timeout(600); ok('mixer closes',not g.evaluate("document.getElementById('sheet').classList.contains('open')"))
    # lights out, with the finger resting over a button when it unlocks
    box=g.locator('#go').bounding_box(); cx,cy=box['x']+box['width']/2,box['y']+box['height']/2; g.tap('#tout'); g.wait_for_timeout(600); ok('lights out',g.is_visible('#dark')); g.touchscreen.tap(cx,cy); g.wait_for_timeout(300); ok('a drip on the screen does nothing',g.is_visible('#dark') and st(g)=='running')
    d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy}]}); g.wait_for_timeout(1300); ok('a hold brings the controls back',not g.is_visible('#dark')); d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(900); ok('and presses nothing underneath',st(g)=='running' and g.get_attribute('#go','aria-label')=='Stop the storm'); g.wait_for_timeout(200); g.tap('#go'); g.wait_for_timeout(1900); ok('buttons work again after that',st(g)=='suspended',st(g))
    g.tap('#btime'); g.wait_for_timeout(300); ok('timer opens and stays',g.is_visible('#ask')); g.tap('#ask >> text="15 min"'); g.wait_for_timeout(200); ok('timer set',g.inner_text('#btime')=='15 min',g.inner_text('#btime')); g.tap('#tout'); g.wait_for_timeout(1800); ok('lights out from stopped also starts the storm',st(g)=='running' and g.is_visible('#dark'),st(g))
    print('errors',E); b.close()
