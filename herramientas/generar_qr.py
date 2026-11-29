# -*- coding: utf-8 -*-
"""Genera el QR de la guía web de CAPUCHINOCUCARACHINO.

Crea en qr/ (raíz del repositorio):
  QR_guia.png         -> solo el código, 1200 px, para pegar en diseños
  QR_guia.svg         -> el código en vector, para imprimir del tamaño que sea
  QR_guia_tarjeta.png -> el código con texto, lista para imprimir o mandar

Uso: python herramientas/generar_qr.py [url]
"""
import sys
from pathlib import Path

import qrcode
import qrcode.image.svg
from PIL import Image, ImageDraw, ImageFont

URL = sys.argv[1] if len(sys.argv) > 1 else "https://capuchinocucarachino.netlify.app/"
SALIDA = Path(__file__).resolve().parent.parent / "qr"
ESPRESSO, ESPUMA, ANTOJITO = "#2A1810", "#FFF7EC", "#FF6B3D"


def fuente(nombres, tam):
    for n in nombres:
        try:
            return ImageFont.truetype(n, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=2)
    qr.add_data(URL)
    qr.make(fit=True)

    codigo = qr.make_image(fill_color=ESPRESSO, back_color=ESPUMA).convert("RGB")
    codigo = codigo.resize((1200, 1200), Image.NEAREST)
    codigo.save(SALIDA / "QR_guia.png")
    qr.make_image(image_factory=qrcode.image.svg.SvgPathImage).save(str(SALIDA / "QR_guia.svg"))

    ancho, alto = 1200, 1650
    tarjeta = Image.new("RGB", (ancho, alto), ESPUMA)
    d = ImageDraw.Draw(tarjeta)
    d.rounded_rectangle([20, 20, ancho - 20, alto - 20], radius=60, outline=ESPRESSO, width=10)
    titulo = fuente(["seguisb.ttf", "arialbd.ttf"], 92)
    sub = fuente(["segoeuib.ttf", "arialbd.ttf"], 50)
    texto = fuente(["segoeui.ttf", "arial.ttf"], 40)

    def centrado(y, s, f, color=ESPRESSO):
        w = d.textlength(s, font=f)
        d.text(((ancho - w) / 2, y), s, font=f, fill=color)

    centrado(80, "CAPUCHINO", titulo)
    centrado(180, "CUCARACHINO", titulo, "#C98A4B")
    lema = "Antojitos vivos para tu mascota"
    w = d.textlength(lema, font=sub)
    d.rounded_rectangle([(ancho - w) / 2 - 36, 296, (ancho + w) / 2 + 36, 384], radius=26, fill=ANTOJITO, outline=ESPRESSO, width=5)
    centrado(310, lema, sub)
    tarjeta.paste(codigo.resize((900, 900), Image.NEAREST), (150, 430))
    centrado(1360, "Escanéame: guía de cuidados", sub)
    centrado(1430, "para tu mascota y tus moscas", sub)
    centrado(1530, URL.replace("https://", "").rstrip("/"), texto, "#6B3F26")
    tarjeta.save(SALIDA / "QR_guia_tarjeta.png")
    for f in ("QR_guia.png", "QR_guia.svg", "QR_guia_tarjeta.png"):
        print("OK", SALIDA / f)


if __name__ == "__main__":
    main()
