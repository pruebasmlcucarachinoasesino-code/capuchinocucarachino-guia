# CAPUCHINOCUCARACHINO · Guía de cuidados

> *Antojitos vivos para tu mascota.*

Guía web de cuidados para los clientes de CAPUCHINOCUCARACHINO. El cliente escanea un QR y llega a una página hecha para celular con:

- **10 guías de mascotas** que comen mosca de la fruta: rana dardo, tritón, araña saltarina, tarántula, amblipígido, mantis, camaleón, gecko diurno, anolis y pez betta.
- **3 guías de los antojitos** que vendemos: *Drosophila melanogaster*, *Drosophila funebris* (cómo cuidar el vaso y cómo servirlas) y grillo juvenil (cómo desempacarlos, con video, y cómo guardar los que sobran). El botón amarillo "Guía de cuidados" de la portada abre un menú con las tres.
- Las guías de las moscas abren primero una pantalla con el dibujo de la mosca y solo dos botones: **¿A dónde llegó tu pedido?** "CDMX o Edomex" (vaso listo, video de desempaque) u "Otro estado" (frasco de envío, video para pasarlas a su vaso). Cada botón lleva a su propia dirección (`#/mosca-melanogaster/cdmx`, `#/mosca-melanogaster/otro-estado`, igual para funebris), así que el botón "atrás" del celular regresa a la elección. Arriba del video hay un interruptor para cambiar de opción. Se configura en `envio` (textos y `ruta` de cada opción) y en `guiasAntojitos[].envio.local` / `.foraneo` (video y pasos).
- **Invitación a reseñas:** un grillo, una mosca o una araña saltarina (se turnan al azar, con dos animaciones cada uno) aparece mientras se navega e invita a dejar reseña con foto en Mercado Libre. Textos y enlace en `resenas`. Si el cliente toca "Dejar mi reseña" no vuelve a salir en 3 días; si la cierra, vuelve en 2 minutos.
- El grillo se vende en paquete de 50 y de 100 piezas (cada uno con 10% extra): cada uno tiene su enlace en `config.mercadoLibre` (`grillo` y `grillo-100`) y en el antojito se listan en `compras`.
- Una comparación entre las dos moscas, los productos para su hogar y un teléfono para dudas o quejas.

Para comprar, cada botón lleva a la publicación que corresponde en Mercado Libre. La página **no** toma pedidos ni guarda datos de los clientes.

**Página publicada:** https://capuchinocucarachino.netlify.app/

---

## Cómo está armado

La página es un solo archivo HTML (`sitio/index.html`) que **se genera** a partir de los archivos de `fuente/`. Nunca se edita `sitio/` a mano: se cambia la fuente y se vuelve a construir.

```
Guia_Web/
├── fuente/                    ← lo que se edita
│   ├── contenido.json         ← TODOS los textos, datos, teléfonos y enlaces de Mercado Libre
│   ├── plantilla.html         ← estructura de la página
│   ├── estilos.css            ← diseño (colores, letras, tamaños)
│   ├── app.js                 ← lo que hace la página (menús, fichas, filtros)
│   ├── manual_plantilla.html  ← plantilla de la hoja de marca
│   ├── ilustraciones/         ← un dibujo .svg por mascota y por antojito
│   ├── marca/isotipo.svg      ← el logo (taza con Capu)
│   └── videos/                ← videos originales (por ahora, el de la araña saltarina)
├── herramientas/
│   ├── construir.py           ← arma sitio/, docs/ y marca/
│   ├── generar_qr.py          ← arma los QR de qr/
│   └── md_a_word.py           ← convierte docs/Contenido_guia.md a Word
├── sitio/                     ← lo que publica Netlify (generado, no editar)
├── docs/Contenido_guia.md     ← todos los textos en un solo documento, para revisar (generado)
├── marca/Manual_de_marca.html ← hoja de marca: logo, colores, letras e ilustraciones (generado)
├── qr/                        ← QR para imprimir (generado)
├── netlify.toml               ← le dice a Netlify que publique sitio/
└── requirements.txt           ← librerías de Python que se necesitan
```

Las claves de `contenido.json` que empiezan con `_` (por ejemplo `_origen` o `_nota`) son internas: el script las quita y **no** se publican.

---

## Preparar la computadora (una sola vez)

Se necesita **Python 3.10 o más nuevo**. Después, desde la carpeta del repositorio:

```powershell
python -m pip install -r requirements.txt
```

---

## El día a día

### 1. Cambiar un texto, un dato o un enlace

Todo está en `fuente/contenido.json`. Algunos ejemplos:

| Quiero cambiar… | Dónde está en `contenido.json` |
|---|---|
| Teléfonos | `config.telefonos` |
| Enlaces de Mercado Libre | `config.mercadoLibre` (uno por producto y `tienda`) |
| Ficha, menú, casa o dato curioso de una mascota | `mascotas` → la mascota por su `id` |
| Guía de una mosca o del grillo (pasos, video, botones de compra) | `guiasAntojitos` |
| Tabla melanogaster vs. funebris | `antojitos.comparacion` |
| Productos de "Arma su hogar" | `productos.lista` |
| Aviso del veterinario y avisos del pie | `avisoCuidados` y `avisos` |

### 2. Construir

```powershell
python herramientas/construir.py
```

Esto arma `sitio/index.html`, prepara el video, actualiza `marca/Manual_de_marca.html` y escribe `docs/Contenido_guia.md` con su versión en Word (`.docx`). Si no se necesita el Word, agrega `--sin-word`.

### 3. Revisar

Abre `sitio/index.html` con doble clic. La vista local no carga el video ni las letras de internet, pero todo lo demás se ve igual que en línea.

### 4. Publicar

Netlify está ligado a este repositorio: cada vez que se sube un cambio a la rama `main` (commit y push), publica `sitio/` solo, en un par de minutos.

```powershell
git add -A
git commit -m "Describe el cambio"
git push
```

Si algún día se desliga, el plan B es arrastrar la carpeta `sitio` en Netlify → proyecto `capuchinocucarachino` → **Deploys**.

La dirección no cambia, así que **el QR impreso sigue sirviendo**.

---

## Agregar algo nuevo

### Una mascota

1. Dibuja su ilustración en `fuente/ilustraciones/<id>.svg` (viewBox `0 0 200 200`, contorno `#2A1810`, el mismo estilo que las demás).
2. Copia una mascota en `contenido.json` → `mascotas`, cámbiale el `id` (el mismo nombre que el `.svg`) y llena sus datos.
3. En `antojitos` de esa mascota indica qué le das: `melanogaster`, `funebris` o `grillo`.
4. Construye. La mascota aparece en la lista, en los filtros y en "¿Para quién es?" de cada antojito.

### Un producto (por ejemplo, las hojas de almendro cuando estén publicadas)

1. Agrega su enlace en `config.mercadoLibre` con un `id` corto (por ejemplo `"hojas-almendro"`).
2. Agrégalo en `productos.lista` con ese mismo `id`.
3. Agrega su ícono en `PROD_ICO` dentro de `fuente/app.js`.
4. Si quieres sugerirlo en alguna mascota, pon el `id` en su lista `productos`.

### Un video

Pon el archivo en `fuente/videos/` y agrega a la mascota un bloque `video` con `archivo`, `poster`, `titulo` y `_origen` (copia el de la araña saltarina). `construir.py` lo copia a `sitio/videos/` con inicio rápido y saca su portada.

### Otra dirección o un QR nuevo

```powershell
python herramientas/generar_qr.py https://nueva-direccion.netlify.app/
```

Cada guía también tiene su propia dirección, por ejemplo `…/#/rana-dardo` o `…/#/mosca-melanogaster`, por si quieres un QR distinto en cada etiqueta.

---

## La marca, en corto

| Color | Código | Uso |
|---|---|---|
| Espresso | `#2A1810` | Textos y contornos |
| Capuchino | `#C98A4B` | Color de marca |
| Espuma | `#FFF7EC` | Fondo |
| Antojito | `#FF6B3D` | Botones de compra |
| Hoja | `#1F7A45` | Botón de llamar |
| Miel | `#FFC53D` | Etiquetas y detalles |

Letras: **Fredoka** (títulos) y **Nunito** (textos), las dos de Google Fonts. Todo el detalle está en `marca/Manual_de_marca.html`.

---

## Reglas del contenido

- **Solo guías por especie:** nada de pedidos por WhatsApp ni recordatorios de compra.
- **Comprar = Mercado Libre:** cada botón lleva a su publicación.
- **El teléfono es solo para dudas o quejas.** Solo vendemos en línea.
- **Cada ficha de mascota debe decir** que son cuidados básicos y generales y que siempre se recomienda acudir a un veterinario de animales exóticos.
- **No se inventan datos del negocio.** Lo que no se sabe se pregunta antes de publicarlo.

---

## Detalles técnicos

- Sin frameworks ni dependencias en la página: HTML, CSS y JavaScript simples, todo dentro de `index.html`. Las ilustraciones van como SVG adentro del mismo archivo.
- Navegación por `#/<id>`: cada guía tiene su propio enlace y funciona el botón de "atrás".
- La única cosa que guarda el navegador del cliente es cuál es "su mascota" (estrella), en `localStorage`.
- Es accesible: tiene textos alternativos, foco visible y respeta "reducir movimiento".
- El video lleva `preload="none"`: solo se descarga si el cliente le da play.
