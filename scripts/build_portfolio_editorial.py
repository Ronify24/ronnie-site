"""Build the portfolio PDF on macOS with ReportLab, Pillow and ffmpeg."""
from pathlib import Path
from io import BytesIO
from subprocess import check_output
from PIL import Image
from reportlab.pdfbase import pdfmetrics as fonts
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.lib.utils import simpleSplit

root = Path(__file__).resolve().parents[1]
assets = root/'assets'
for key, family, index in [
    ('text', 'Avenir Next', 5), ('bold', 'Avenir Next', 2),
    ('title', 'Avenir Next', 0), ('mono', 'Menlo', 0),
]:
    fonts.registerFont(TTFont(key, f'/System/Library/Fonts/{family}.ttc', subfontIndex=index))
W,H,M = 640,760,38
paper,white,mint,body,quiet = '#06191E','#FFF9EF','#88E7D6','#DBE7E7','#A9C4C7'
site = 'https://ronniecleland.com/'
c = Canvas(str(assets/'Ronnie-Cleland-Portfolio.pdf'),pagesize=(W,H))
c.setAuthor('Ronnie Cleland')
c.setTitle('Ronnie Cleland | Creative Technology & AI Product Design')

def line(s,y,size=17,font='text',color=white,x=M,space=0,url=None):
    if font == "title":
        space = -.043 * size
    width=fonts.stringWidth(s,font,size)+space*(len(s)-1)
    assert x+width<=W-18, (s,x+width)
    t=c.beginText(x,H-y)
    t.setFont(font,size)
    t.setCharSpace(space)
    t.setFillColor(HexColor(color))
    t.textOut(s)
    t.setCharSpace(0)
    c.drawText(t)
    if url:
        c.linkURL(url,(x-3,H-y-7,x+width+3,H-y+size+2))
        c.setStrokeColor(HexColor('#467775'))
        c.setLineWidth(.7)
        c.line(x,H-y-4,x+width,H-y-4)

def para(s,y,maxlines=3,size=16.4,lead=24):
    lines=simpleSplit(s,'text',size,W-2*M)
    assert len(lines)<=maxlines,lines
    for i,l in enumerate(lines):
        line(l,y+i*lead,size,'text',body)

def caption(s,y,x=M):
    line(s.upper(),y,12,'mono',mint,x=x,space=.52)

def page(n,label):
    c.setFillColor(HexColor(paper))
    c.rect(0,0,W,H,fill=1,stroke=0)
    if n>1:
        line(label.upper(),36,11.5,'mono',mint,space=1.05)
        line('0%d   /   06'%n,36,11,'mono',quiet,x=544)

def photo(src,y,h,area=(0,0,1,1),x=0,w=W,url=None):
    if isinstance(src,int):
        data=check_output(['ffmpeg','-loglevel','error','-ss',str(src),'-i',str(assets/'GenAI_Animation_SDR.mp4'),'-frames:v','1','-q:v','1','-f','image2pipe','-vcodec','mjpeg','-'])
        img=ImageReader(BytesIO(data))
    elif src.endswith('.jpg'):
        img=ImageReader(str(assets/src))
    else:
        im=Image.open(root/'gallery'/'masters'/'v2'/('lumify_v2_'+src+'.png')).convert('RGB')
        buf=BytesIO()
        im.thumbnail((2350,1600),Image.Resampling.LANCZOS)
        im.save(buf,'JPEG',quality=90,subsampling=0,optimize=True)
        buf.seek(0)
        img=ImageReader(buf)
    a,b,d,e=area
    iw,ih=img.getSize()
    scale=max(w/(iw*(d-a)),h/(ih*(e-b)))
    iw*=scale
    ih*=scale
    c.saveState()
    p=c.beginPath()
    p.rect(x,H-y-h,w,h)
    c.clipPath(p,stroke=0)
    c.drawImage(img,x+w/2-iw*(a+d)/2,H-y-h/2-ih*(1-(b+e)/2),iw,ih)
    c.restoreState()
    if url:
        c.linkURL(url,(x,H-y-h,x+w,H-y))

def link(label,url,y,x=M):
    line(label,y,15,'bold',mint,x=x,url=url)

page(1,'')
photo(10,0,360,url=site+'#reel')
line('Ronnie Cleland',440,58,'title')
line('Creative Technology Leader   /   AI Product Designer',478,19,'bold',mint)
line('I build creative software with an artist’s eye.',548,26,'bold',space=-.55)
para('More than 20 years in animation, VFX and real-time production shape how I build tools for artists. As co-founder and Chief Creative Technology Officer at Lumify AI, I design the interface and write the code behind it.',592,4)
link('Watch the reel',site+'#reel',721)
link('Explore Lumify',site+'#workspace',721,455)
c.showPage()

page(2,'Lumify   /   Art direction')
line('Where does your eye go?',95,39,'title')
photo('GShaded',125,156,(.066,.16,.752,.906),M,279)
photo(10,125,156,(0,0,1,1),323,279)
caption('The gray 3D layout',305)
caption('Warm window light in the reel',305,x=323)
para('In the gray scene, the musicians share the stage. In the reel, sunlight catches the brass and silhouettes the trumpet player. The same staging feels more intimate.',348)
photo('Layers',426,225,(.155,.295,.978,.88),M,564)
caption('A second arrangement in Lumify',677)
para('I designed controls for lighting, materials and time of day. Here the trumpeter sits on his own layer, so an artist can move him independently.',705,2,15.4,22)
c.showPage()

page(3,'DreamWorks Animation   /   Location look development')
croods='https://player.vimeo.com/video/462445892?h=3cdd3f57a6'
dragon='https://player.vimeo.com/video/464816152?h=d1eb93eae4'
photo('reel-462445892.jpg',60,195,url=croods)
link('The Croods: A New Age',croods,282)
line('Watch location reel',282,11.5,'mono',quiet,x=470,url=croods)
line('How surfaces tell a story',342,37,'title')
para('At DreamWorks, I led artists in translating the art director’s vision into the color, texture and finish of each environment. In the snowy forest, a small pool of light draws us in. In the Hidden World, the cave itself glows.',382,4)
photo('reel-464816152.jpg',480,211,url=dragon)
link('How to Train Your Dragon: The Hidden World',dragon,724)
line('Watch location reel',724,11.5,'mono',quiet,x=470,url=dragon)
c.showPage()

page(4,'Lumify   /   Interaction design')
line('Which take is in the cut?',95,39,'title')
para('In “Last Drop,” a robot tips a bottle over a wilting plant. The timing of that pour matters. An artist needs to try another performance without losing the one already in the edit.',139)
photo('Audio',219,324,(.303,.291,.978,.802),url=site+"#workspace")
photo('Audio',561,43,(.202,.869,.681,.945),M,564)
para('I built a side-by-side viewer that keeps previewing a take separate from putting it in the cut. Here, Take 1 stays in the edit while the artist reviews three alternatives. Each take links back to its original still.',659,4)
c.showPage()

page(5,'Lumify   /   Product engineering')
line('Before the next render',95,39,'title')
para('A director wants new stills for three shots. What will they cost? If the connection drops, which ones actually ran?',138,2)
photo('Batch',192,286,(.03,.25,.99,.979),M,564)
caption('The Rooftop Lab     /     Shot history and batch selection',502)
line('Review the cost',548,20,'bold',mint)
para('I added a quote before submission so artists can review the selected shots and approve the cost before a batch starts.',578,2)
line('Check interrupted work',653,20,'bold',mint)
para('I built recovery controls so teams can check a job’s status before paying to run it again. My JavaScript interface and Python/Flask services keep jobs and revisions together in one project history.',683,3)
c.showPage()

page(6,'Lumify   /   AI product design')
line('One project, many tools',95,39,'title')
photo('Workspace',125,313,url=site+'#workspace')
para('I connected Runway, fal.ai and World Labs in one workspace. Artists can use Nano Banana 3 for images, Seedream 5.5 Layers with LumiLayers for edits, HappyWan for video, and Trellis 2 or Tripo H3.1 for 3D meshes.',480,4)
link('Explore the workspace',site+'#workspace',598)
link('View my résumé',site+'assets/RonnieCleland_2026_Resume.pdf',598,270)
link('Film credits','https://www.imdb.com/name/nm2748136/',598,490)
line('Ronnie Cleland',685,33,'title')
link('ronnie@lumifyai.com','mailto:ronnie@lumifyai.com',724)
link('ronniecleland.com',site,724,270)
link('LinkedIn','https://www.linkedin.com/in/ronniecleland/',724,490)
c.showPage()
c.save()
