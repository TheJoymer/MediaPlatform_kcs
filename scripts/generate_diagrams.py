from pathlib import Path
import xml.etree.ElementTree as ET
import cairosvg

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs' / 'diagrams'
OUT.mkdir(parents=True, exist_ok=True)

DIAGRAMS = {
    '01-kcs-cycle': {
        'title': 'Рабочий поток KCS — MediaPlatform',
        'nodes': [
            ('n1','Issue / инцидент',80,70,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;'),
            ('n2','Поиск готовой\nстатьи',330,70,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;'),
            ('n3','Разбор и решение\nпроблемы',580,70,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;'),
            ('n4','Фиксация решения\nпо шаблону KCS',830,70,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;'),
            ('n5','Использование и\nобратная связь',830,230,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;'),
            ('n6','Проверка качества\nи актуальности',580,230,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;'),
            ('n7','Анализ и улучшение\nбазы знаний',330,230,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;'),
            ('n8','Стандарты и\nобучение команды',80,230,190,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;'),
        ],
        'edges': [('n1','n2',''),('n2','n3',''),('n3','n4',''),('n4','n5',''),('n5','n6',''),('n6','n7',''),('n7','n8',''),('n8','n1','')],
        'width':1100,'height':390
    },
    '02-architecture': {
        'title': 'Архитектура KCS-интеграции',
        'nodes': [
            ('g1','GitHub Issues\nшаблон KCS',70,130,180,80,'rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;'),
            ('g2','GitHub Actions\nopened / edited /\nclosed',330,130,210,80,'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;'),
            ('g3','Node.js / marked\nsanitize-html',630,60,210,80,'rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;'),
            ('g4','BookStack REST API\nPOST /api/pages\nPUT /api/pages/{id}',630,210,210,100,'rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;'),
            ('g5','BookStack\nкниги / главы /\nстраницы',930,130,180,80,'rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;'),
            ('g6','Скрытый маркер\nPAGE_ID в Issue',330,300,210,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;'),
            ('g7','MariaDB\nпостоянное\nхранилище',930,300,180,70,'shape=cylinder;whiteSpace=wrap;html=1;boundedLbl=1;fillColor=#f5f5f5;strokeColor=#666666;'),
        ],
        'edges': [('g1','g2',''),('g2','g3',''),('g3','g4',''),('g4','g5',''),('g5','g7',''),('g4','g6',''),('g6','g1','')],
        'width':1180,'height':430
    },
    '03-knowledge-structure': {
        'title': 'Структура базы знаний BookStack',
        'nodes': [
            ('s1','Полка (опционально)\nMediaPlatform',420,35,280,60,'rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;'),
            ('s2','Книга\nMediaPlatform — Администрирование и DevOps',330,135,460,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;'),
            ('s3','Глава\nРазвёртывание и конфигурация инфраструктуры',330,245,460,70,'rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;'),
            ('s4','Статьи KCS\nDocker / Jenkins / Flask / CI runner / API',330,360,460,80,'rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;'),
        ],
        'edges': [('s1','s2',''),('s2','s3',''),('s3','s4','')],
        'width':1120,'height':500
    }
}

for stem, d in DIAGRAMS.items():
    mxfile = ET.Element('mxfile', {'host':'app.diagrams.net','modified':'2026-12-17T00:00:00.000Z','agent':'ChatGPT','version':'24.7.17','type':'device'})
    diagram = ET.SubElement(mxfile,'diagram',{'id':stem,'name':d['title']})
    model = ET.SubElement(diagram,'mxGraphModel',{'dx':'1200','dy':'800','grid':'1','gridSize':'10','guides':'1','tooltips':'1','connect':'1','arrows':'1','fold':'1','page':'1','pageScale':'1','pageWidth':str(d['width']),'pageHeight':str(d['height']),'math':'0','shadow':'0'})
    root = ET.SubElement(model,'root')
    ET.SubElement(root,'mxCell',{'id':'0'})
    ET.SubElement(root,'mxCell',{'id':'1','parent':'0'})
    for node_id,label,x,y,w,h,style in d['nodes']:
        cell = ET.SubElement(root,'mxCell',{'id':node_id,'value':label.replace('\n','&#xa;'),'style':style,'vertex':'1','parent':'1'})
        ET.SubElement(cell,'mxGeometry',{'x':str(x),'y':str(y),'width':str(w),'height':str(h),'as':'geometry'})
    for i,(src,tgt,label) in enumerate(d['edges'],1):
        cell = ET.SubElement(root,'mxCell',{'id':f'e{i}','value':label,'style':'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeWidth=2;','edge':'1','parent':'1','source':src,'target':tgt})
        ET.SubElement(cell,'mxGeometry',{'relative':'1','as':'geometry'})
    ET.ElementTree(mxfile).write(OUT/f'{stem}.drawio',encoding='utf-8',xml_declaration=True)

# Human-readable vector previews used in the report. Source .drawio files remain fully editable.
SVG_STYLE = '''<style>text{font-family:DejaVu Sans,Arial,sans-serif;fill:#172033}.node{stroke:#41546f;stroke-width:2;rx:12;ry:12}.edge{stroke:#52657e;stroke-width:2.5;fill:none;marker-end:url(#arrow)}.label{font-size:15px;fill:#41546f}.title{font-size:24px;font-weight:bold}</style>'''

def make_svg(stem,d):
    width,height=d['width'],d['height']
    s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',SVG_STYLE,
       '<defs><marker id="arrow" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#52657e"/></marker></defs>',
       '<rect width="100%" height="100%" fill="#ffffff"/>',f'<text class="title" x="35" y="32">{d["title"]}</text>']
    colors=['#dae8fc','#d5e8d4','#fff2cc','#f8cecc','#e1d5e7','#f5f5f5']
    by_id={}
    for idx,(nid,label,x,y,w,h,style) in enumerate(d['nodes']):
        fill=colors[idx%len(colors)]
        s.append(f'<rect class="node" x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>')
        lines=label.split('\n')
        font=13 if w < 220 else 16
        start=y+h/2-(len(lines)-1)*font*0.65
        for j,line in enumerate(lines):
            line=line.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
            s.append(f'<text x="{x+w/2}" y="{start+j*font*1.35}" text-anchor="middle" dominant-baseline="middle" font-size="{font}" font-weight="600">{line}</text>')
        by_id[nid]=(x,y,w,h)
    for i,(src,tgt,label) in enumerate(d['edges']):
        x,y,w,h=by_id[src]; X,Y,W,H=by_id[tgt]
        if abs((x+w/2)-(X+W/2)) > abs((y+h/2)-(Y+H/2)):
            x1=x+w if X>x else x; y1=y+h/2; x2=X if X>x else X+W; y2=Y+H/2
        else:
            x1=x+w/2; y1=y+h if Y>y else y; x2=X+W/2; y2=Y if Y>y else Y+H
        mid=(x1+x2)/2
        s.append(f'<path class="edge" d="M{x1},{y1} L{mid},{y1} L{mid},{y2} L{x2},{y2}"/>')
    s.append('</svg>')
    svg=''.join(s)
    (OUT/f'{stem}.svg').write_text(svg,encoding='utf-8')
    cairosvg.svg2png(bytestring=svg.encode(),write_to=str(OUT/f'{stem}.png'),output_width=width,output_height=height)

for stem,d in DIAGRAMS.items(): make_svg(stem,d)
print('Created:', ', '.join(p.name for p in sorted(OUT.iterdir())))
