import sys, base64, threading, http.server, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':800,'height':800})
    pg.on('pageerror', lambda e: print('PAGEERR',e)); pg.on('console', lambda m: print('CONSOLE',m.text) if m.type=='error' else None)
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html'); pg.wait_for_function('window.ready===true',timeout=120000)
    for k in sys.argv[1:]:
        d=pg.evaluate(f'window.render("{k}")'); open(f'{k}.png','wb').write(base64.b64decode(d.split(',')[1])); print(k)
    b.close()
