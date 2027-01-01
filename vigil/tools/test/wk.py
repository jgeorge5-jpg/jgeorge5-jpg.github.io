import os,sys,time,subprocess,json; sys.path.insert(0,'/home/claude/test')
from srv import *
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
from selenium.webdriver.common.by import By
os.environ.update(DISPLAY=':77',XDG_RUNTIME_DIR='/tmp/wk',LIBGL_ALWAYS_SOFTWARE='1',GDK_BACKEND='x11',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',PULSE_SERVER='unix:/tmp/wk/pulse.sock')
os.chmod('/tmp/wk',0o700)
if os.environ.get('WKLOG'): os.environ.update(GST_DEBUG='2,webkit*:4',GST_DEBUG_FILE='/tmp/wk/gst.log',GST_DEBUG_NO_COLOR='1')
def up():
    x=subprocess.Popen(['Xvfb',':77','-screen','0','1400x1100x24','+extension','GLX'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
    a=subprocess.Popen(['pulseaudio','--daemonize=no','--exit-idle-time=-1','--system=false','-n','-L','module-native-protocol-unix socket=/tmp/wk/pulse.sock auth-anonymous=1','-L','module-null-sink sink_name=out rate=48000'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
    o=Options(); o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'; o.add_argument('--automation')
    d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); return x,a,d
def down(x,a,d):
    try: d.quit()
    except Exception as e: print('quit',e)
    a.terminate(); x.terminate()
