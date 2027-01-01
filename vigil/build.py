"""One template, two pages: the HTML page at /vigil/ and the Home Screen app at /vigil/app/."""
import re,pathlib
R=pathlib.Path(__file__).parent; T=(R/'template.html').read_text()
def page(mode,base,links,door): return T.replace('{{MODE}}',mode).replace('{{BASE}}',base).replace('{{LINKS}}',links).replace('{{DOOR}}',door)
splash=''.join(f'\n<link rel="apple-touch-startup-image" media="(device-width:{w}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)" href="icons/splash-{w}.png">' for w,h in((440,956),(402,874)))
(R/'index.html').write_text(page('html','','','App')); (R/'app').mkdir(exist_ok=True); (R/'app/index.html').write_text(page('app','\n<base href="../">','\n<link rel="manifest" href="app/manifest.webmanifest">'+splash,'HTML'))
