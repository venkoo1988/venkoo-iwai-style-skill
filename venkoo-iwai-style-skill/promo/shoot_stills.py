import os, io, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

HERE=os.path.dirname(os.path.abspath(__file__))
COMP=os.path.join(HERE,"comp.html")
OUT=os.path.join(HERE,"_stills.png")
times=[float(x) for x in (sys.argv[1].split(",") if len(sys.argv)>1 else "0.6,2.4,4.6,7.2,9.4,11.0,12.9,14.0,16.0,19.5".split(","))]

with sync_playwright() as p:
    b=p.chromium.launch(channel="msedge", headless=True, args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    pg=b.new_page(viewport={"width":1920,"height":1080}, device_scale_factor=1)
    errs=[]
    pg.on("pageerror", lambda e: errs.append("PAGEERR: "+str(e)))
    pg.on("console", lambda m: errs.append("CONSOLE "+m.type+": "+m.text) if m.type in ("error","warning") else None)
    pg.goto("file://"+COMP.replace("\\","/")+"?hud=1")
    pg.evaluate("window.__ready")
    tiles=[]
    cols=3
    for t in times:
        pg.evaluate(f"window.__seek({t})")
        pg.wait_for_timeout(60)
        im=Image.open(io.BytesIO(pg.screenshot())).convert("RGB").resize((640,360))
        ImageDraw.Draw(im).text((6,6), f"t={t}", fill=(220,0,0))
        tiles.append(im)
    b.close()

rows=(len(tiles)+cols-1)//cols
sheet=Image.new("RGB",(640*cols,360*rows),(0,0,0))
for i,im in enumerate(tiles):
    sheet.paste(im,((i%cols)*640,(i//cols)*360))
sheet.save(OUT)
print("wrote",OUT,"| errors:", errs[:8] if errs else "none")
