from pathlib import Path
import json,base64
r=Path(__file__).resolve().parents[1]
mimes={'index.html':'text/html; charset=utf-8','style.css':'text/css; charset=utf-8','app.js':'application/javascript; charset=utf-8','cases.js':'application/javascript; charset=utf-8','month.js':'application/javascript; charset=utf-8','afli-logo.png':'image/png','persi.png':'image/png'}
assets={}
for n,mime in mimes.items():
 path=r/'frontend'/n
 binary=n.endswith('.png')
 assets[n]={'mime':mime,'enc':'b64' if binary else 'text','data':base64.b64encode(path.read_bytes()).decode('ascii') if binary else path.read_text()}
(r/'worker/index.js').write_text('const ASSETS='+json.dumps(assets,ensure_ascii=False,separators=(',',':'))+';\n'+(r/'worker/handler.js').read_text())
