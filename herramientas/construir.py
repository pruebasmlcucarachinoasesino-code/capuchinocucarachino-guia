# -*- coding: utf-8 -*-
"""Arma la guía web de CAPUCHINOCUCARACHINO (todas las rutas son relativas a la raíz del repositorio).

Lee   fuente/            plantilla, estilos, app.js, contenido.json, ilustraciones, marca/isotipo.svg
      fuente/videos/     los videos que pide contenido.json (campo "_origen" de cada video)
Crea  sitio/             lo que publica Netlify (index.html + videos/)
      docs/Contenido_guia.md y .docx   los textos para revisar en Word
      marca/Manual_de_marca.html       hoja de marca (logo, colores, letras, ilustraciones)

Uso: python herramientas/construir.py [--sin-word]
"""
import json
import re
import shutil
import subprocess
import sys
import urllib.parse
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
HERRAMIENTAS = RAIZ / "herramientas"
FUENTE = RAIZ / "fuente"
SITIO = RAIZ / "sitio"
DOCS = RAIZ / "docs"
MARCA = RAIZ / "marca"
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]
DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]


def leer(p):
    return Path(p).read_text(encoding="utf-8")


def svg_compacto(texto):
    texto = re.sub(r"<!--.*?-->", "", texto, flags=re.S)
    texto = re.sub(r">\s+<", "><", texto)
    return re.sub(r"\s{2,}", " ", texto).strip()


def sin_privados(obj):
    """Quita las claves que empiezan con "_" (rutas locales, notas internas)."""
    if isinstance(obj, dict):
        return {k: sin_privados(v) for k, v in obj.items() if not k.startswith("_")}
    if isinstance(obj, list):
        return [sin_privados(v) for v in obj]
    return obj


def para_script(obj):
    """JSON seguro dentro de <script>."""
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def fecha_larga(d):
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"


def ffmpeg():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def buscar_videos(nodo):
    """Todos los videos de contenido.json: cualquier objeto con "archivo" y "_origen"."""
    if isinstance(nodo, dict):
        if "archivo" in nodo and "_origen" in nodo:
            yield nodo
        for v in nodo.values():
            yield from buscar_videos(v)
    elif isinstance(nodo, list):
        for v in nodo:
            yield from buscar_videos(v)


def preparar_videos(datos):
    """Copia cada video a sitio/ con inicio rápido (faststart) y saca su portada."""
    exe = ffmpeg()
    for v in buscar_videos(datos):
        origen = RAIZ / v["_origen"]
        destino = SITIO / v["archivo"]
        portada = SITIO / v["poster"]
        if not origen.exists():
            sys.exit(f"No encontré el video: {origen}")
        destino.parent.mkdir(parents=True, exist_ok=True)
        al_dia = destino.exists() and destino.stat().st_mtime >= origen.stat().st_mtime
        if not al_dia:
            if exe:
                subprocess.run([exe, "-hide_banner", "-loglevel", "error", "-y", "-i", str(origen),
                                "-c", "copy", "-movflags", "+faststart", str(destino)], check=True)
            else:
                shutil.copy2(origen, destino)
            print("OK", destino.relative_to(RAIZ))
        if exe and (not portada.exists() or not al_dia):
            subprocess.run([exe, "-hide_banner", "-loglevel", "error", "-y", "-ss", "1", "-i", str(origen),
                            "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "4", str(portada)], check=True)
            print("OK", portada.relative_to(RAIZ))


def construir_sitio(datos, ilus, isotipo):
    favicon = "data:image/svg+xml," + urllib.parse.quote(isotipo)
    html = leer(FUENTE / "plantilla.html")
    publicos = sin_privados({k: v for k, v in datos.items() if k != "pendientes"})
    reemplazos = {
        "{{ESTILOS}}": leer(FUENTE / "estilos.css"),
        "{{SCRIPT}}": leer(FUENTE / "app.js"),
        "{{DATOS}}": para_script(publicos),
        "{{ILUS}}": para_script(ilus),
        "{{ISOTIPO}}": re.sub(r"<title>.*?</title>", "", isotipo),
        "{{FAVICON}}": favicon,
    }
    for k, v in reemplazos.items():
        html = html.replace(k, v)
    faltan = re.findall(r"\{\{[A-Z0-9]+\}\}", html)
    if faltan:
        sys.exit(f"Faltó reemplazar: {faltan}")
    salida = SITIO / "index.html"
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(html, encoding="utf-8")
    print("OK", salida.relative_to(RAIZ), f"({len(html.encode('utf-8')) // 1024} KB)")


def tel_bonito(n):
    n = re.sub(r"\D", "", n)
    return f"{n[:2]} {n[2:6]} {n[6:]}" if len(n) == 10 else n


def construir_md(datos):
    antojitos = {a["id"]: a for a in datos["antojitos"]["lista"]}
    prod = {p["id"]: p["nombre"] for p in datos["productos"]["lista"]}
    ml = datos["config"]["mercadoLibre"]
    L = []
    a = L.append
    a("# Guía de cuidados · CAPUCHINOCUCARACHINO")
    a("")
    a("*Textos de la página web para revisión. Corrige aquí y avísame: los cambios se pasan a la página.*")
    a("")
    a("| **Dato** | **Valor** |")
    a("|---|---|")
    a(f"| Fecha | {fecha_larga(date.today())} |")
    a("| Archivo de donde sale la página | `fuente/contenido.json` |")
    a("| Carpeta que publica Netlify | `sitio` |")
    a("| Página publicada | https://capuchinocucarachino.netlify.app/ |")
    a("| Lema | " + datos["marca"]["slogan"] + " |")
    a("")
    a("> La guía solo explica cuidados por especie. No hay pedidos por WhatsApp ni recordatorios de compra: para resurtir, cada botón manda a la publicación de Mercado Libre que corresponde. El teléfono es solo para dudas o quejas.")
    a("")
    a("> Los datos de cuidado son básicos y generales. La página lo dice en cada ficha de mascota y recomienda acudir siempre a un veterinario de animales exóticos.")
    a("")
    a("## Pendientes antes de publicar")
    a("")
    if datos["pendientes"]:
        for p in datos["pendientes"]:
            a(f"- [Pendiente: {p.rstrip('.')}]")
    else:
        a("No hay pendientes: la guía está lista para publicarse.")
    if datos.get("_resueltos"):
        a("")
        a("**Lo que se resolvió en la última revisión:**")
        for r in datos["_resueltos"]:
            a(f"- {r}")
    a("")
    a("## Contacto y tienda")
    a("")
    k = datos["contacto"]
    a(f"- **{k['titulo']}** {k['texto']}")
    a("- **Teléfonos:** " + " y ".join(tel_bonito(t) for t in datos["config"]["telefonos"]))
    a(f"- **Nota:** {k['enLinea']}")
    a("")
    a("| **Botón** | **A dónde manda en Mercado Libre** |")
    a("|---|---|")
    nombres = {"tienda": "Tienda (todos los productos)", "melanogaster": "Mosca melanogaster",
               "funebris": "Mosca funebris", "grillo": "Grillo juvenil (50 piezas)",
               "grillo-100": "Grillo juvenil (100 piezas)", "mangle": "Tronco de mangle",
               "manzanita": "Tronco de manzanita", "nano-cubo": "Mini cubo terrario"}
    for clave, url in ml.items():
        a(f"| {nombres.get(clave, clave)} | `{url.split('?')[0]}` |")
    a("")
    a("## Textos generales")
    a("")
    a("### Portada")
    h = datos["hero"]
    a(f"- **Etiqueta:** {h['etiqueta']} (botón: al tocarlo abre las guías de " +
      ", ".join(g["nombre"].lower() for g in datos["guiasAntojitos"]) + ")")
    a(f"- **Título:** {h['titulo']}")
    a(f"- **Texto:** {h['subtitulo']}")
    a(f"- **Botones:** {h['boton']} · {h['boton2']}")
    a("")
    A = datos["antojitos"]
    a(f"### {A['titulo']}")
    a(A["subtitulo"])
    a("")
    for x in A["lista"]:
        a(f"- **{x['nombre']} ({x['apodo']}):** {x['resumen']}")
    a("")
    C = A["comparacion"]
    a(f"**{C['titulo']}**")
    a("")
    a("| **Tema** | **Melanogaster** | **Funebris** |")
    a("|---|---|---|")
    for f in C["filas"]:
        a(f"| {f['tema']} | {f['melanogaster']} | {f['funebris']} |")
    a("")
    a(C["regla"])
    a("")
    pr = datos["productos"]
    a(f"### {pr['titulo']}")
    a(pr["subtitulo"])
    a("")
    for p in pr["lista"]:
        a(f"- **{p['nombre']}:** {p['texto']}" + (f" {p['nota']}" if p.get("nota") else ""))
    if pr.get("_nota"):
        a("")
        a(f"*{pr['_nota']}*")
    a("")
    rs = datos.get("resenas")
    if rs:
        a("### Invitación a dejar reseña")
        a(f"Un grillo, una mosca o una araña saltarina (se turnan al azar, cada uno con dos animaciones) aparece mientras el cliente navega. Botón: **{rs['boton']}** → `{rs['enlace']}`. Ayuda: {rs['ayuda']}")
        a("")
        nombres_a = {"grillo": "Grillo", "mosca": "Mosca", "arana": "Araña saltarina"}
        for k, lista_m in rs["mensajes"].items():
            for msj in lista_m:
                a(f"- **{nombres_a.get(k, k)}:** {msj}")
        a("")
    E = datos.get("envio")
    if E:
        a("### Guías de moscas: ¿a dónde llegó tu pedido?")
        a(f"Al abrir la guía de una mosca solo se ven su dibujo y la pregunta **{E['pregunta']}** {E['texto']}")
        a("")
        for k in ("local", "foraneo"):
            a(f"- **{E[k]['titulo']}** ({E[k]['detalle']}) → abre la guía con su video y pasos de desempaque.")
        a(f"- Ya dentro de la guía, arriba del video: **{E.get('etiquetaCambio', E['pregunta'])}** con las dos opciones para cambiar.")
        a("")
    a("### Avisos")
    if datos.get("avisoCuidados"):
        a(f"- **En cada ficha de mascota y bajo la lista de mascotas:** {datos['avisoCuidados']}")
    for t in datos["avisos"]:
        a(f"- **Al pie de la página:** {t}")
    a("")
    a("## Guías de los antojitos")
    s = datos["servir"]
    for g in datos["guiasAntojitos"]:
        a("")
        a(f"### {g['nombre']}")
        a(f"*{g['cientifico']}*")
        a("")
        a(f"**Frase:** {g['gancho']}")
        a("")
        a("| **Ficha** | **Valor** |")
        a("|---|---|")
        for f in g["ficha"]:
            a(f"| {f['etiqueta']} | {f['valor']} |")
        a("")
        if g.get("video"):
            a(f"**Video:** {g['video']['titulo']} (archivo `{g['video']['_origen']}`)")
            a("")
        E = datos.get("envio", {})
        for k in ("local", "foraneo"):
            if g.get("envio", {}).get(k):
                m = g["envio"][k]
                a(f"**{E['pregunta']} → {E[k]['titulo']}: {m['titulo']}**")
                a(f"*Video: {m['video']['titulo']} (archivo `{m['video']['_origen']}`)*")
                for i, x in enumerate(m["pasos"], 1):
                    a(f"{i}. {x}")
                a("")
        a(f"**{g.get('tituloCuidados', 'Cómo cuidar tu vaso')}**")
        for c in g["cuidados"]:
            a(f"- {c}")
        a("")
        a(f"**{g.get('tituloPasos', s['titulo'])}**")
        for i, p in enumerate(g.get("pasos", s["pasos"]), 1):
            a(f"{i}. **{p['titulo']}.** {p['texto']}")
        for t in g["manejoTips"]:
            a(f"- {t}")
        a("")
        para = [f"{m['nombre']} ({r['para'].lower()})" for m in datos["mascotas"]
                for r in m.get("antojitos", []) if r["id"] == g["antojito"]]
        a("**¿Para quién es?** " + "; ".join(para) + ".")
        a("")
        a(f"**¿Sabías que…?** {g['dato']}")
        a("")
        a(f"**El error más común:** {g['error']}")
        if g.get("ctaTitulo"):
            a("")
            a(f"**{g['ctaTitulo']}** {g.get('ctaTexto', '')}")
    a("")
    a("## Las 10 mascotas")
    for n, m in enumerate(datos["mascotas"], 1):
        a("")
        a(f"### {n}. {m['nombre']}")
        a(f"*{m['cientifico']} · {m['grupo']} · Nivel {m['nivel'].lower()}*")
        a("")
        a(f"**Frase:** {m['gancho']}")
        a("")
        a("| **Ficha** | **Valor** |")
        a("|---|---|")
        for f in m["ficha"]:
            a(f"| {f['etiqueta']} | {f['valor']} |")
        a("")
        mm = m["menu"]
        come = [DIAS[i] for i, v in enumerate(mm["semana"]["dias"]) if v]
        a("**Su menú de antojitos**")
        for r in m.get("antojitos", []):
            a(f"- **{antojitos[r['id']]['nombre']}:** {r['para']}")
        a(f"- **¿Quién come moscas?** {mm['quien']}")
        a(f"- **¿Cada cuándo?** {mm['frecuencia']}")
        a(f"- **¿Cuántas?** {mm['porcion']}")
        a(f"- **{mm['semana']['etiqueta']} (ejemplo):** {', '.join(come)}")
        a(f"- **Tip:** {mm['tip']}")
        if m.get("video"):
            a("")
            a(f"**Video:** {m['video']['titulo']} (archivo `{m['video']['_origen']}`)")
        a("")
        a("**Su casa**")
        for c in m["casa"]:
            a(f"- {c}")
        a("")
        a(f"**¿Se puede cargar?** {m['manejo']}")
        a("")
        a(f"**¿Sabías que…?** {m['dato']}")
        a("")
        a(f"**El error más común:** {m['error']}")
        if m.get("nota"):
            a("")
            a(f"**Nota:** {m['nota']}")
        if m.get("productos"):
            a("")
            a("**Productos que se le sugieren:** " + ", ".join(prod[p] for p in m["productos"]))
    DOCS.mkdir(exist_ok=True)
    salida = DOCS / "Contenido_guia.md"
    salida.write_text("\n".join(L) + "\n", encoding="utf-8")
    print("OK", salida.relative_to(RAIZ))
    sys.path.insert(0, str(HERRAMIENTAS))
    import md_a_word
    md_a_word.convertir(salida)


def construir_manual(datos, ilus, isotipo):
    plantilla = FUENTE / "manual_plantilla.html"
    if not plantilla.exists():
        return
    uri = {k: "data:image/svg+xml;charset=utf-8," + urllib.parse.quote(v) for k, v in ilus.items()}
    personajes = [(m["id"], m["nombre"], m["fondo"]) for m in datos["mascotas"]]
    personajes += [(x["ilustracion"], x["nombre"], x["fondo"]) for x in datos["antojitos"]["lista"]]
    galeria = "".join(
        f'<figure style="background:{fondo}"><img src="{uri[i]}" alt="{nombre}"><figcaption>{nombre}</figcaption></figure>'
        for i, nombre, fondo in personajes)
    html = leer(plantilla)
    html = html.replace("{{ISOTIPO}}", re.sub(r"<title>.*?</title>", "", isotipo))
    html = html.replace("{{GALERIA}}", galeria)
    html = html.replace("{{SLOGAN}}", datos["marca"]["slogan"])
    html = html.replace("{{FECHA}}", fecha_larga(date.today()))
    MARCA.mkdir(exist_ok=True)
    salida = MARCA / "Manual_de_marca.html"
    salida.write_text(html, encoding="utf-8")
    print("OK", salida.relative_to(RAIZ))


def main():
    datos = json.loads(leer(FUENTE / "contenido.json"))
    isotipo = svg_compacto(leer(FUENTE / "marca" / "isotipo.svg"))
    ilus = {p.stem: svg_compacto(leer(p)) for p in sorted((FUENTE / "ilustraciones").glob("*.svg"))}
    necesarias = [m["id"] for m in datos["mascotas"]] + [x["ilustracion"] for x in datos["antojitos"]["lista"]]
    faltantes = [n for n in necesarias if n not in ilus]
    if faltantes:
        sys.exit(f"Faltan ilustraciones: {faltantes}")
    ilus["isotipo"] = isotipo
    preparar_videos(datos)
    construir_sitio(datos, ilus, isotipo)
    construir_manual(datos, ilus, isotipo)
    if "--sin-word" not in sys.argv:
        construir_md(datos)


if __name__ == "__main__":
    main()
