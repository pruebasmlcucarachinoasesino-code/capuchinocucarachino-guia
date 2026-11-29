# -*- coding: utf-8 -*-
"""Convierte los .md del proyecto (el subconjunto de Markdown que usamos) a Word.
Uso: python md_a_word.py archivo.md [archivo2.md ...]  -> crea el .docx junto a cada .md"""
import re
import sys
from pathlib import Path
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, Cm, RGBColor

CAFE = RGBColor(0x3F, 0x3A, 0x35)
GRIS = RGBColor(0x59, 0x59, 0x59)
INLINE = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[Pendiente[^\]]*\])")


def sombrear(elemento, color):
    pr = elemento.get_or_add_tcPr() if elemento.tag.endswith("tc") else elemento.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), color)
    pr.append(shd)


def borde_izq(parrafo, color="A8A29A"):
    ppr = parrafo._p.get_or_add_pPr()
    bdr = OxmlElement("w:pBdr")
    izq = OxmlElement("w:left")
    for k, v in (("val", "single"), ("sz", "18"), ("space", "8"), ("color", color)):
        izq.set(qn(f"w:{k}"), v)
    bdr.append(izq)
    ppr.append(bdr)


def texto(parrafo, s, negrita=False, cursiva=False, color=None):
    for parte in INLINE.split(s):
        if not parte:
            continue
        b, i, mono, pend = negrita, cursiva, False, False
        if parte.startswith("**") and parte.endswith("**"):
            parte, b = parte[2:-2], True
        elif parte.startswith("`") and parte.endswith("`"):
            parte, mono = parte[1:-1], True
        elif parte.startswith("[Pendiente"):
            pend = True
        elif parte.startswith("*") and parte.endswith("*") and len(parte) > 2:
            parte, i = parte[1:-1], True
        run = parrafo.add_run(parte)
        run.bold, run.italic = b, i
        if mono:
            run.font.name = "Consolas"
        if pend:
            run.font.highlight_color = WD_COLOR_INDEX.YELLOW
        if color:
            run.font.color.rgb = color


def campo_pagina(parrafo):
    run = parrafo.add_run()
    for tipo, txt in (("begin", None), (None, "PAGE"), ("end", None)):
        if tipo:
            el = OxmlElement("w:fldChar")
            el.set(qn("w:fldCharType"), tipo)
        else:
            el = OxmlElement("w:instrText")
            el.set(qn("xml:space"), "preserve")
            el.text = txt
        run._r.append(el)


def preparar(doc, pie):
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.59), Cm(27.94)
    for lado in ("left_margin", "right_margin"):
        setattr(sec, lado, Cm(2.2))
    sec.top_margin, sec.bottom_margin = Cm(2), Cm(2)
    normal = doc.styles["Normal"]
    normal.font.name, normal.font.size = "Arial", Pt(10.5)
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial")
    normal.paragraph_format.space_after = Pt(4)
    for nombre, tam in (("Title", 20), ("Heading 1", 15), ("Heading 2", 12.5), ("Heading 3", 11)):
        st = doc.styles[nombre]
        st.font.name, st.font.size, st.font.color.rgb = "Arial", Pt(tam), CAFE
        st.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial")
        st.paragraph_format.space_before = Pt(14 if nombre != "Heading 3" else 10)
        st.paragraph_format.space_after = Pt(4)
    p = sec.footer.paragraphs[0]
    texto(p, f"{pie} · Página ", color=GRIS)
    campo_pagina(p)
    for r in p.runs:
        r.font.size = Pt(8)


def tabla(doc, filas):
    filas = [[c.strip() for c in f.strip().strip("|").split("|")] for f in filas]
    filas = [f for f in filas if not all(re.fullmatch(r":?-{3,}:?", c) for c in f)]
    ncol = len(filas[0])
    t = doc.add_table(rows=len(filas), cols=ncol)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, f in enumerate(filas):
        for j in range(ncol):
            celda = t.cell(i, j)
            p = celda.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            texto(p, f[j].replace("**", "") if i == 0 else f[j], negrita=(i == 0))
            for r in p.runs:
                r.font.size = Pt(9.5)
            if i == 0:
                sombrear(celda._tc, "D9D5CF")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def convertir(md):
    md = Path(md)
    lineas = md.read_text(encoding="utf-8").splitlines()
    doc = Document()
    titulo_doc = next((l[2:] for l in lineas if l.startswith("# ")), md.stem)
    preparar(doc, f"MOSCAS · {titulo_doc}")
    i = 0
    while i < len(lineas):
        l = lineas[i]
        s = l.strip()
        if not s:
            i += 1
            continue
        if s.startswith("```"):
            i += 1
            while i < len(lineas) and not lineas[i].strip().startswith("```"):
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(0)
                run = p.add_run(lineas[i])
                run.font.name, run.font.size = "Consolas", Pt(9.5)
                i += 1
            i += 1
            continue
        if s.startswith("|"):
            bloque = []
            while i < len(lineas) and lineas[i].strip().startswith("|"):
                bloque.append(lineas[i])
                i += 1
            tabla(doc, bloque)
            continue
        if s.startswith("# "):
            doc.add_heading(s[2:], level=0)
        elif s.startswith("### "):
            doc.add_heading(s[4:], level=2)
        elif s.startswith("## "):
            doc.add_heading(s[3:], level=1)
        elif s.startswith("> "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.4)
            borde_izq(p)
            sombrear(p._p, "F3F1EE")
            texto(p, s[2:])
        elif re.match(r"^\s*[-*] ", l):
            nivel = (len(l) - len(l.lstrip())) // 2
            p = doc.add_paragraph(style="List Bullet" if nivel == 0 else f"List Bullet {min(nivel + 1, 3)}")
            p.paragraph_format.space_after = Pt(2)
            texto(p, re.sub(r"^\s*[-*] ", "", l))
        elif re.match(r"^\s*\d+\. ", l):
            nivel = (len(l) - len(l.lstrip())) // 2
            num, resto = re.match(r"^\s*(\d+)\. (.*)", l).groups()
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.9 + 0.6 * nivel)
            p.paragraph_format.first_line_indent = Cm(-0.5)
            p.paragraph_format.space_after = Pt(2)
            texto(p, f"{num}. {resto}")
        elif s.startswith("*") and s.endswith("*") and not s.startswith("**"):
            p = doc.add_paragraph()
            texto(p, s[1:-1], cursiva=True, color=GRIS)
        else:
            p = doc.add_paragraph()
            texto(p, s)
        i += 1
    salida = md.with_suffix(".docx")
    doc.core_properties.title = titulo_doc
    doc.core_properties.author = "Moscas"
    doc.save(salida)
    print("OK", salida)
    return salida


if __name__ == "__main__":
    for a in sys.argv[1:]:
        convertir(a)
