# a new version reaches the phone on the very next open, even behind a 10-minute cache like GitHub's
import http.server,threading,functools,shutil,os; from playwright.sync_api import sync_playwright
LOG=[]; W='/tmp/upd'; shutil.rmtree(W,ignore_errors=True); os.makedirs(W); shutil.copytree('/home/claude/vigil',W+'/vigil',ignore=shutil.ignore_patterns('tools'))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json','.js':'text/javascript','.mp3':'audio/mpeg'}
    def __init__(s,*a,**k): super().__init__(*a,directory=W,**k)
    def end_headers(s): s.send_header('Cache-Control','max-age=600'); super().end_headers()
    def log_message(s,*a): LOG.append(s.path+' '+str(a[1]) if len(a)>1 else s.path)
s=http.server.ThreadingHTTPServer(('127.0.0.1',8820),H); threading.Thread(target=s.serve_forever,daemon=True).start(); U='http://localhost:8820/vigil/app/'; ok=lambda n,v,x='':print('ok  ' if v else 'FAIL',n,x if not v else '')
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(); g=c.new_page(); g.goto(U); g.wait_for_timeout(3500); ok('first open',g.inner_text('#sname')=='Rooftop'); g.reload(); g.wait_for_timeout(800); ok('kept by the worker',g.evaluate('!!navigator.serviceWorker.controller'))
    f=W+'/vigil/js/scenes.js'; t=open(f).read(); assert "'Rooftop'" in t; open(f,'w').write(t.replace("'Rooftop'","'Rooftop two'",1)); os.utime(f,(2e9,2e9)); LOG.clear(); g.close(); g=c.new_page(); g.goto(U); g.wait_for_timeout(1200); print('   asked the server for',[x for x in LOG if 'scenes' in x or x.startswith('/vigil/app/ ')]); ok('the next open has the new version',g.inner_text('#sname')=='Rooftop two',g.inner_text('#sname'))
    c.set_offline(True); g.reload(); g.wait_for_timeout(900); ok('and with no signal it still opens, newest copy',g.inner_text('#sname')=='Rooftop two',g.inner_text('#sname')); b.close()
