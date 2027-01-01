# Vigil
A thunderstorm for a dark room. Live at https://jgeorge5-jpg.github.io/vigil/ (the HTML page) and https://jgeorge5-jpg.github.io/vigil/app/ (the Home Screen app).

Edit `template.html`, `css/` and `js/`, then run `python3 build.py`, which writes both pages. Raise `V` in `sw.js` when a file in `CORE` changes. Sound credits are in the app under Mixer, About.

`tools/sound/` made the files in `audio/`. It needs ffmpeg, numpy and scipy, and these GitHub projects cloned under `/home/claude/src/`, named `owner_project`: graphoflife/meditation-sounds, Muges/ambientsounds, sgossner/VSCO-2-CE and sgossner/VCSL. The live thunder isn't made there; it is worked out on the phone by `js/bolt.js`.

`tools/test/` drives the app the way a thumb would: `t3.py`, `t6.py`, `t7.py`, `t9.py` (real touch) and `t10.py` in Chromium (Playwright), `w5.py` in WebKit, the engine Safari uses (Ubuntu's webkit2gtk-driver, the gstreamer plugins and Selenium). `soak_w.py` and `soak_c.py` leave the storm running for minutes and print its memory. Paths point at `/home/claude`; change them to run it elsewhere.

The camera flash, YouTube and the Home Screen icon only work from this address. The private copy inside Claude has the storm, the screen flash and the music.
