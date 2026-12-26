"""Shared site résumé layout. Requires ReportLab, pypdfium2, Pillow and macOS Arial/Georgia fonts."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as col
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
import pypdfium2 as pdf
out = Path(__file__).resolve().parents[1] / 'assets'
for name,file in [('Sans','Arial'),('Bold','Arial Bold'),('Display','Georgia')]:
 pm.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/'+file+'.ttf'))
pm.registerFontFamily('Sans',normal='Sans',bold='Bold')
ink='#102D36'; body='#203740'; teal='#006E70'; muted='#455F68'; line='#BCD3D1'
L,R=43,569
def txt(s,x,y,size=10,font='Sans',color=ink,right=False):
 c.setFont(font,size);c.setFillColor(col(color))
 (c.drawRightString if right else c.drawString)(x,y,s)
def rule(y):
 c.setLineWidth(.65);c.setStrokeColor(col(line));c.line(L,y,R,y)
def link(label,url,x,y,size=10):
 txt(label,x,y,size,'Sans',teal)
 c.linkURL(url,(x,y-3,x+pm.stringWidth(label,'Sans',size),y+size+1))
def para(s,y,size=10.6,leading=14.1,x=L,color=body,font='Sans'):
 p=Paragraph(s,ParagraphStyle('p',fontName=font,fontSize=size,leading=leading,textColor=col(color),splitLongWords=False))
 _,h=p.wrap(R-x,792);p.drawOn(c,x,y-h);return y-h
def bullet(s,y):
 txt('•',L+1,y-10,11,'Bold',teal)
 return para(s,y,x=L+14)-4
def section(label,y):
 txt(label.upper(),L,y-10,9.6,'Bold',teal)
 start=L+pm.stringWidth(label.upper(),'Bold',9.6)+12
 c.setLineWidth(.65);c.setStrokeColor(col(line));c.line(start,y-7,R,y-7)
 return y-22
def role(title,org,dates,y):
 txt(org,L,y-12,13,'Bold')
 txt(dates,R,y-12,10,'Sans',muted,True)
 txt(title,L,y-28,10.6,'Bold',teal)
 return y-35
def compact(org,title,dates,y):
 txt(org,L,y-11,11.6,'Bold')
 x=L+pm.stringWidth(org,'Bold',11.6)+10
 assert x+pm.stringWidth(title,'Sans',10.4)<R-69,(title,x)
 txt(title,x,y-11,10.4,'Sans',teal)
 txt(dates,R,y-11,9.8,'Sans',muted,True)
 return y-17
def heading():
 txt('Ronnie Cleland',L,724,34,'Display')
 txt('Creative Technology Leader  /  AI Product Designer',L,699,15,'Bold',teal)
 link('ronnie@lumifyai.com','mailto:ronnie@lumifyai.com',L,677)
 link('ronniecleland.com','https://ronniecleland.com',166,677)
 link('linkedin.com/in/ronniecleland','https://www.linkedin.com/in/ronniecleland/',274,677)
 link('View Lumify workspace','https://ronniecleland.com/#workspace',464,677,9.8)
 rule(664)
 return para('I build creative software with an artist’s eye. More than 20 years in feature animation, visual effects and real-time production shape how I approach technology. Today, I bring that experience into AI product design and engineering, building tools that give artists greater control over their creative decisions.',651,11.4,15.5,color=ink)
def footer(page):
 if full:
  rule(43);txt('Ronnie Cleland',L,27,9,'Bold');txt('ronniecleland.com',L+89,27,9,'Sans',muted)
  txt(str(page)+'  /  2',R,27,9,'Bold',teal,True)
 c.showPage()
def lumify(y):
 y=role('Co-Founder & Chief Creative Technology Officer','Lumify AI','2024 – Present',y)
 y=bullet('Lead product strategy, creative direction and UX design for Lumify, a generative AI platform that connects image creation, video production and 3D world building in one workspace.',y)
 y=bullet('Translated look development and cinematography practices into controls for lighting, materials and camera direction, giving artists a consistent way to shape shots across AI models.',y)
 y=bullet('Integrated Runway, fal.ai and World Labs through a shared JavaScript interface and Python/Flask services that preserve project history across providers.',y)
 y=bullet('Built a non-destructive production workflow that traces each take back to its source and keeps experimental revisions separate from the approved edit.',y)
 if full:
  y=bullet('Built cost approval and job recovery into batch processing so production teams can review expenses before generation and check interrupted jobs before resubmitting work.',y)
 return y
def dream(y):
 y=role('Department Chair  /  Look Development Supervisor  /  Environment Surfacing Lead','DreamWorks Animation','2010 – 2021',y)
 y=bullet('Led environment look development and surfacing for animated features, translating art direction into decisions about color, texture and how materials respond to light.',y)
 if full:
  y=bullet('Guided shot reviews and set surfacing priorities to maintain visual continuity as sequences evolved.',y)
 y=para('<b>Selected credits</b> &nbsp; How to Train Your Dragon: The Hidden World, The Croods: A New Age, Kung Fu Panda 3, The Boss Baby and Puss in Boots.',y-1,10.3,14,x=L+14,color=muted)
 return y
def recent(y):
 y=compact('FableLight Studios','Digital Innovation','2023 – 2024',y)
 y=para('Co-designed tools and workflows with artists to turn early story ideas into visual concepts.',y)-11
 y=compact('Spire Animation','Unreal Look Development Designer','2021 – 2023',y)
 return para('Built environments for Trouble in Unreal Engine and Substance for real-time shot planning.',y)
def tools(y):
 y=section('Technical skills',y)
 y=para('<b>Art &amp; design</b> &nbsp; Look development, interaction design, Unreal Engine, Substance, Maya, Photoshop',y)-4
 y=para('<b>Development</b> &nbsp; JavaScript, HTML/CSS, Python, Flask, REST APIs, SQLite, FFmpeg',y)-4
 if full:y=para('<b>Working knowledge</b> &nbsp; PyTorch, CUDA, Diffusers, Transformers, ComfyUI',y)
 return y
def first():
 y=heading()
 y=section('Selected leadership experience',y-(15 if full else 11))
 y=lumify(y)
 y=dream(y-13)
 if not full:
  y=section('Additional experience',y-15)
  y=recent(y)
  y=para('<b>Earlier VFX work</b> &nbsp; Sony Pictures Imageworks, Rhythm &amp; Hues, Asylum VFX, Gentle Giant and Look FX.',y-8,10,13)
  y=tools(y-13)
  y=section('Education',y-10)
  y=para('Gnomon, Certificate of Visual FX &nbsp; / &nbsp; Delgado, Visual Communications &nbsp; / &nbsp; USC, Media Arts',y,10.3,14)
 else:
  y=section('Real-time production',y-20)
  y=role('Unreal Look Development Designer','Spire Animation','2021 – 2023',y)
  y=para('Developed environments for Trouble with the previsualization team, refining materials in Substance and using Unreal Engine to review lighting changes in real time.',y)
 print(full,'p1 bottom',y)
 footer(1)
def second():
 txt('Ronnie Cleland',L,737,21,'Display');txt('Creative Technology  /  AI Product Design',R,738,10.5,'Bold',teal,True);rule(720)
 y=section('Lumify product architecture',701)
 for name,s in [
 ('Creative continuity','Designed a shared reference library that links approved artwork to individual shots. Artists can establish a consistent look across a sequence while varying the staging of each shot.'),
 ('Model integration','Mapped the capabilities of different AI models to familiar creative tasks, from editing individual image layers with Seedream 5.5 to building 3D meshes with Trellis 2 and Tripo H3.1.'),
 ('Editorial pipeline','Connected shot review to a timeline where artists sequence approved takes, refine timing and add dialogue and sound. Integrated FFmpeg to assemble and export review cuts.')]:
  y=para('<b>'+name+'</b> &nbsp; '+s,y,11,15)-11
 y=section('Additional studio experience',y-10)
 for org,title,dates,s in [
 ('FableLight Studios','Digital Innovation','2023 – 2024','Co-designed tools and workflows with artists to turn early story ideas into visual concepts.'),
 ('Asylum VFX','Texture Artist','2008 – 2010','Textured assets for The Curious Case of Benjamin Button, The Sorcerer’s Apprentice, Prince of Persia and a Verizon Droid commercial.'),
 ('Rhythm & Hues','Texture TD','2008 – 2009','Primary texture artist for Land of the Lost, Night at the Museum 2 and Cirque du Freak.'),
 ('Gentle Giant','Next-Generation Character Development','2007 – 2008','Refined the surfaces of scanned characters and creatures for film and toys. Created game art for Golden Axe: Beast Rider.'),
 ('Look FX','Matte Painter & Rotoscope Artist','2006','Created matte paintings for a NASA simulation ride and rotoscoped shots for Pirates of the Caribbean: Dead Man’s Chest, Rocky Balboa and The Nightmare Before Christmas.'),
 ('Sony Pictures Imageworks','Dust-Busting Roto Artist','2005','Removed dust and film artifacts from Ghost Rider footage. Trained in Maya and the studio’s VFX pipeline.')]:
  y=compact(org,title,dates,y);y=para(s,y,10.6,14.5)-12
 y=tools(y-5)
 y=section('Education',y-16)
 y=para('<b>Gnomon</b> &nbsp; Certificate of Visual FX, Hollywood, CA<br/><b>Delgado</b> &nbsp; Visual Communications, New Orleans, LA<br/><b>USC</b> &nbsp; Media Arts, Columbia, SC',y)
 print('p2 bottom',y);footer(2)

def build(detailed):
    global full, c
    full = detailed
    stem = 'Ronnie_Cleland_Creative_AI_Platform_Architect' if full else 'RonnieCleland_2026_Resume'
    file = out / (stem + '.pdf')
    c = canvas.Canvas(str(file), pagesize=(612, 792), invariant=1)
    c.setAuthor('Ronnie Cleland')
    c.setTitle('Ronnie Cleland | Creative Technology & AI Product Design')
    first()
    if full:
        second()
    c.save()
    with pdf.PdfDocument(str(file)) as doc:
        for i, page in enumerate(doc):
            suffix = '_page2_preview.png' if i else '_preview.png'
            page.render(scale=2.5).to_pil().save(out / (stem + suffix))


if __name__ == '__main__':
    build(False)
    build(True)
