/* CAPUCHINOCUCARACHINO · Guía de cuidados (sin dependencias) */
(function () {
  'use strict';

  var D = window.GUIA;
  var ILUS = window.ILUS;
  var CFG = D.config || {};
  var ML = CFG.mercadoLibre || {};
  var TITULO = document.title;

  /* ---------- utilidades ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var URI = {};
  Object.keys(ILUS).forEach(function (k) {
    URI[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ILUS[k]);
  });
  var almacen = {
    get: function (k, d) {
      try { var v = localStorage.getItem('cc_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem('cc_' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
    quitar: function (k) { try { localStorage.removeItem('cc_' + k); } catch (e) { /* nada */ } }
  };
  function buscar(lista, id) { return (lista || []).filter(function (x) { return x.id === id; })[0]; }
  function mascota(id) { return buscar(D.mascotas, id); }
  function guia(id) { return buscar(D.guiasAntojitos, id); }
  function antojito(id) { return buscar(D.antojitos.lista, id); }
  function producto(id) { return buscar(D.productos.lista, id); }

  /* ---------- iconos ---------- */
  var I = {
    temp: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 9v8"/>',
    gota: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    regla: '<rect x="2.5" y="8" width="19" height="8" rx="2"/><path d="M6.5 8v3M10.5 8v4M14.5 8v3M18.5 8v4"/>',
    reloj: '<path d="M6 3h12M6 21h12"/><path d="M8 3v2.5a4 4 0 0 0 1.6 3.2L12 10.5l2.4-1.8A4 4 0 0 0 16 5.5V3M8 21v-2.5a4 4 0 0 1 1.6-3.2L12 13.5l2.4 1.8a4 4 0 0 1 1.6 3.2V21"/>',
    ola: '<path d="M3 9c2.5-2 4.5-2 7 0s4.5 2 7 0 3.5-1 4-1M3 15c2.5-2 4.5-2 7 0s4.5 2 7 0 3.5-1 4-1"/>',
    casa: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"/>',
    mano: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5m0 0V4.5a1.5 1.5 0 0 1 3 0V11m0 0V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6.5 7S5 18 4 15l-1-3a1.5 1.5 0 0 1 2.7-1.2L8 13"/>',
    foco: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/>',
    alerta: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17v.5"/>',
    menu: '<path d="M5 3v7a2 2 0 0 0 2 2m0 0v9m0-9a2 2 0 0 0 2-2V3M7 3v5M16 21V3c2.5 1 4 4 4 8h-4"/>',
    compartir: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    estrella: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
    izq: '<path d="M15 5l-7 7 7 7"/>',
    der: '<path d="M9 5l7 7-7 7"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    escudo: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    ala: '<path d="M3 19C5 10 11 5 21 4c-1 9-7 14-15 16"/><path d="M7 17c3-4 7-7 11-9"/>',
    corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    chat: '<path d="M4 20l1.4-4A8 8 0 1 1 8.5 19Z"/><path d="M9 10h6M9 13.5h4"/>',
    tel: '<path d="M6.6 3.5h3l1.6 4.2-2 1.3a11.5 11.5 0 0 0 5.8 5.8l1.3-2 4.2 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/>',
    tienda: '<path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3"/>',
    libro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
    vaso: '<path d="M6 4h12l-1.6 16H7.6L6 4Z"/><path d="M6.4 8.5h11.2"/>',
    salto: '<path d="M3 19c2-8 6-12 9-12s7 4 9 12"/><path d="m17 15 4 4 1-5"/>',
    caja: '<path d="M3 8l9-4 9 4v9l-9 4-9-4Z"/><path d="M3 8l9 4 9-4M12 12v9"/>',
    camion: '<path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
    abajo: '<path d="M5 9l7 7 7-7"/>',
    estetoscopio: '<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M10 12v2.5a5 5 0 0 0 10 0V13"/><circle cx="20" cy="11" r="2"/>'
  };
  function ico(n) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';
  }
  /* mosquita de la marca (alas cortas, no vuela) */
  var MOSCA = '<svg viewBox="0 0 30 22" aria-hidden="true"><g stroke="#2A1810" stroke-width="1.6" stroke-linecap="round"><path d="M10 15l-3 5M15 16v5M20 15l3 5"/></g><ellipse cx="10" cy="9" rx="6" ry="4" fill="#FFF7EC" stroke="#2A1810" stroke-width="1.6"/><ellipse cx="15" cy="12" rx="9" ry="5.5" fill="#6B3F26" stroke="#2A1810" stroke-width="1.6"/><circle cx="24" cy="10" r="4.5" fill="#C9643B" stroke="#2A1810" stroke-width="1.6"/><circle cx="25.5" cy="9" r="1.4" fill="#FF3B30"/></svg>';

  var PASOS_ICO = {
    golpe: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 14h24l-3 26a3 3 0 0 1-3 2H18a3 3 0 0 1-3-2Z" fill="#FFF7EC" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="9" width="28" height="6" rx="2" fill="#C98A4B" stroke="#2A1810" stroke-width="3"/><path d="M4 22l3 2M4 30l3-1M44 22l-3 2M44 30l-3-1" stroke="#2A1810" stroke-width="3" stroke-linecap="round"/><g fill="#6B3F26"><circle cx="20" cy="34" r="2"/><circle cx="27" cy="36" r="2"/><circle cx="24" cy="30" r="2"/></g></svg>',
    frasco: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="13" y="14" width="22" height="28" rx="6" fill="#FFF7EC" stroke="#2A1810" stroke-width="3"/><rect x="15" y="7" width="18" height="7" rx="2" fill="#1F7A45" stroke="#2A1810" stroke-width="3"/><g fill="#6B3F26"><circle cx="20" cy="30" r="2"/><circle cx="27" cy="26" r="2"/><circle cx="25" cy="34" r="2"/></g></svg>',
    polvo: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 18h16v20a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4Z" fill="#FFF7EC" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><path d="M17 18c0-6 3-10 7-10s7 4 7 10Z" fill="#FF6B3D" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><g fill="#2A1810"><circle cx="21" cy="14" r="1.3"/><circle cx="27" cy="14" r="1.3"/><circle cx="24" cy="11" r="1.3"/></g><g fill="#C98A4B"><circle cx="38" cy="10" r="1.8"/><circle cx="41" cy="16" r="1.5"/><circle cx="36" cy="18" r="1.3"/></g></svg>',
    plato: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="34" rx="18" ry="7" fill="#FFF7EC" stroke="#2A1810" stroke-width="3"/><ellipse cx="24" cy="33" rx="10" ry="3.5" fill="#F4E6D4"/><ellipse cx="20" cy="18" rx="3.6" ry="2.4" fill="#FFF7EC" stroke="#2A1810" stroke-width="1.8"/><ellipse cx="22" cy="23" rx="5" ry="3.4" fill="#6B3F26" stroke="#2A1810" stroke-width="2"/><circle cx="28" cy="22" r="3" fill="#C9643B" stroke="#2A1810" stroke-width="2"/><path d="M37 6l1.5 3 3 1.5-3 1.5L37 15l-1.5-3-3-1.5 3-1.5Z" fill="#FFC53D" stroke="#2A1810" stroke-width="1.8" stroke-linejoin="round"/></svg>'
  };
  PASOS_ICO.caja = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18h36v22a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z" fill="#E7B98A" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><path d="M6 18 2 9h18l4 9M42 18l4-9H28l-4 9" fill="#F4D2AE" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><rect x="15" y="24" width="18" height="10" rx="2" fill="#FFF7EC" stroke="#2A1810" stroke-width="2.5"/><g fill="#6B3F26"><circle cx="20" cy="29" r="1.5"/><circle cx="24" cy="29" r="1.5"/><circle cx="28" cy="29" r="1.5"/></g></svg>';
  PASOS_ICO.tina = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 14h38l-3 26a3 3 0 0 1-3 2H11a3 3 0 0 1-3-2Z" fill="#D9F3F1" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><rect x="15" y="26" width="18" height="12" rx="2" fill="#E7B98A" stroke="#2A1810" stroke-width="2.5"/><path d="M44 14v12" stroke="#FF6B3D" stroke-width="3" stroke-linecap="round"/><path d="M41 14h6M41 26h6" stroke="#FF6B3D" stroke-width="2.5" stroke-linecap="round"/></svg>';
  PASOS_ICO.abrir = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 18h38l-3 22a3 3 0 0 1-3 2H11a3 3 0 0 1-3-2Z" fill="#D9F3F1" stroke="#2A1810" stroke-width="3" stroke-linejoin="round"/><rect x="16" y="28" width="16" height="10" rx="2" fill="#E7B98A" stroke="#2A1810" stroke-width="2.5"/><path d="M16 28l4-12h16l-4 12" fill="#F4D2AE" stroke="#2A1810" stroke-width="2.5" stroke-linejoin="round"/><g stroke="#2A1810" stroke-width="2" stroke-linecap="round"><path d="M10 34l3-3M38 33l-3-3M12 26l2 2"/></g><g fill="#6B3F26"><ellipse cx="13" cy="37" rx="2.5" ry="1.5"/><ellipse cx="36" cy="37" rx="2.5" ry="1.5"/></g></svg>';
  PASOS_ICO.terrario = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="12" width="38" height="30" rx="3" fill="#D9F3F1" stroke="#2A1810" stroke-width="3"/><path d="M5 12h38" stroke="#2A1810" stroke-width="5"/><path d="M7 40v-5c6-3 12-3 18 0s12 3 16 0v5Z" fill="#9A6A45"/><path d="M12 34c3-8 8-12 14-14" fill="none" stroke="#6B3F26" stroke-width="3" stroke-linecap="round"/><ellipse cx="30" cy="31" rx="5" ry="2.4" fill="#C9643B" stroke="#2A1810" stroke-width="2"/><path d="M34 30l4-4M27 31l-2 3M32 32l2 3" stroke="#2A1810" stroke-width="1.8" stroke-linecap="round"/><path d="M36 4l1.5 3 3 1.5-3 1.5L36 13l-1.5-3-3-1.5 3-1.5Z" fill="#FFC53D" stroke="#2A1810" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  var PROD_ICO = {
    manzanita: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M6 40c8-6 12-12 16-20m0 0c2-6 6-10 12-12M22 20c6 0 12 2 16 8M14 32c-4-2-6-6-6-10" stroke="#2A1810" stroke-width="7"/><path d="M6 40c8-6 12-12 16-20m0 0c2-6 6-10 12-12M22 20c6 0 12 2 16 8M14 32c-4-2-6-6-6-10" stroke="#C9643B" stroke-width="3.5"/></g></svg>',
    mangle: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M24 8v16m0 0c-6 4-10 10-12 18m12-18c6 4 10 10 12 18M24 24v18M24 15c-4-2-8-2-12 0" stroke="#2A1810" stroke-width="7"/><path d="M24 8v16m0 0c-6 4-10 10-12 18m12-18c6 4 10 10 12 18M24 24v18M24 15c-4-2-8-2-12 0" stroke="#9A6A45" stroke-width="3.5"/></g><path d="M28 10c4-4 10-4 12 0-4 3-8 3-12 0Z" fill="#8BD346" stroke="#2A1810" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    'nano-cubo': '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="14" width="28" height="26" rx="4" fill="#D9F3F1" stroke="#2A1810" stroke-width="3"/><rect x="8" y="8" width="32" height="8" rx="3" fill="#C98A4B" stroke="#2A1810" stroke-width="3"/><path d="M16 12h2M23 12h2M30 12h2" stroke="#2A1810" stroke-width="2" stroke-linecap="round"/><path d="M15 34c4-8 10-10 16-8" fill="none" stroke="#1F7A45" stroke-width="3" stroke-linecap="round"/></svg>'
  };

  var GRUPOS = {
    'Anfibio': { plural: 'Anfibios', emoji: '🐸' },
    'Arácnido': { plural: 'Arácnidos', emoji: '🕷️' },
    'Insecto': { plural: 'Insectos', emoji: '🦗' },
    'Reptil': { plural: 'Reptiles', emoji: '🦎' },
    'Pez': { plural: 'Peces', emoji: '🐟' }
  };
  var NIVEL = { 'Principiante': '🌱', 'Intermedio': '🌿', 'Avanzado': '🌳' };
  var DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  var DIAS_LARGO = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  /* ---------- enlaces ---------- */
  function enlaceML(clave, texto, clase) {
    var url = ML[clave];
    if (!url) return '';
    return '<a class="btn ' + (clase || '') + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + ico('tienda') + esc(texto) + '</a>';
  }
  /* botones de compra de un antojito (el grillo tiene dos paquetes) */
  function opcionesCompra(a) { return a.compras || [{ id: a.id, texto: a.nombre }]; }
  function botonesCompra(a, clasePrimero, claseResto, prefijo) {
    return opcionesCompra(a).map(function (c, j) {
      return enlaceML(c.id, (prefijo || '') + c.texto, j === 0 ? clasePrimero : claseResto);
    }).join('');
  }
  function iconoAntojito(a) { return a.id === 'grillo' ? '<span aria-hidden="true">🦗</span>' : MOSCA.replace('<svg ', '<svg class="chip__mosca" '); }
  function soloDigitos(n) { return String(n).replace(/\D/g, ''); }
  function telBonito(n) { n = soloDigitos(n); return n.length === 10 ? n.slice(0, 2) + ' ' + n.slice(2, 6) + ' ' + n.slice(6) : n; }
  function telHref(n) { return 'tel:+52' + soloDigitos(n); }
  function waHref(n) { return 'https://wa.me/52' + soloDigitos(n); }
  var TELS = (CFG.telefonos || []).filter(function (t) { return soloDigitos(t).length >= 8; });

  /* ---------- avisos breves ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('visible'); }, 2600);
  }

  /* ---------- inicio ---------- */
  var filtro = 'Todos';

  function tarjetaAntojito(a, horizontal) {
    var acciones = '';
    if (a.guia) acciones += '<a class="btn btn--miel btn--chico' + (a.compras ? ' btn--completo' : '') + '" href="#/' + a.guia + '">' + ico('libro') + 'Ver su guía</a>';
    acciones += a.compras ? botonesCompra(a, 'btn--antojito btn--chico', 'btn--antojito btn--chico') : enlaceML(a.id, 'Comprar', 'btn--antojito btn--chico');
    return '<article class="antojito aparece' + (horizontal ? ' antojito--ancho' : '') + '">' +
      '<div class="antojito__arte" style="background:' + a.fondo + '"><img src="' + URI[a.ilustracion] + '" alt="Ilustración de ' + esc(a.nombre) + '"></div>' +
      '<div class="antojito__info"><span class="chip">' + esc(a.apodo) + '</span><h3>' + esc(a.nombre) + '</h3>' +
      (a.cientifico ? '<p class="cientifico">' + esc(a.cientifico) + '</p>' : '') +
      '<p>' + esc(a.resumen) + '</p></div>' +
      '<div class="antojito__acciones">' + acciones + '</div>' +
      '</article>';
  }

  function pintarFijos() {
    $('#hero-etiqueta').innerHTML = MOSCA + esc(D.hero.etiqueta) + '<span class="hero__flecha">' + ico('abajo') + '</span>';
    $('#hero-guias').innerHTML = '<p>' + esc(D.hero.menuGuias || 'Guías de cuidados') + '</p>' + D.guiasAntojitos.map(function (g) {
      var a = antojito(g.antojito);
      return '<a class="hero-guia" href="#/' + g.id + '"><img src="' + URI[a.ilustracion] + '" alt="" style="background:' + a.fondo + '"><span><strong>' + esc(g.nombre) + '</strong><small>' + esc(a.apodo) + '</small></span><span class="flecha">' + ico('der') + '</span></a>';
    }).join('');
    $('#hero-titulo').innerHTML = esc(D.hero.titulo).replace('antojitos', '<em>antojitos</em>');
    $('#hero-sub').textContent = D.hero.subtitulo;
    $('#hero-boton').textContent = D.hero.boton;
    $('#hero-boton2').textContent = D.hero.boton2;
    $('#hero-slogan').textContent = D.marca.slogan;
    $('#hero-arte').insertAdjacentHTML('beforeend', ['rana-dardo', 'arana-saltarina', 'camaleon', 'betta'].map(function (id) {
      var m = mascota(id);
      return '<a class="hero__amigo" href="#/' + id + '" aria-label="Guía de ' + esc(m.nombre) + '" style="background:' + m.fondo + '"><img src="' + URI[id] + '" alt=""></a>';
    }).join(''));

    $('#aviso-cuidados').innerHTML = avisoVeterinario();

    /* antojitos: las dos moscas, comparación y grillo */
    var A = D.antojitos;
    var C = A.comparacion;
    var mel = antojito('melanogaster');
    var fun = antojito('funebris');
    $('#antojitos-titulo').textContent = A.titulo;
    $('#antojitos-sub').textContent = A.subtitulo;
    $('#antojitos-lista').innerHTML =
      '<div class="antojitos__pareja">' + tarjetaAntojito(mel) + tarjetaAntojito(fun) + '</div>' +
      '<div class="comparacion aparece"><h3>' + esc(C.titulo) + '</h3>' +
      '<div class="comparacion__cabeza"><div><img src="' + URI[mel.ilustracion] + '" alt="" style="background:' + mel.fondo + '">Melanogaster</div><div><img src="' + URI[fun.ilustracion] + '" alt="" style="background:' + fun.fondo + '">Funebris</div></div>' +
      C.filas.map(function (f) {
        return '<div class="comparacion__fila"><small>' + esc(f.tema) + '</small><p>' + esc(f.melanogaster) + '</p><p>' + esc(f.funebris) + '</p></div>';
      }).join('') + '</div>' +
      A.lista.filter(function (a) { return a.id !== 'melanogaster' && a.id !== 'funebris'; }).map(function (a) { return tarjetaAntojito(a, true); }).join('') +
      '<p class="tip regla aparece">' + ico('foco') + '<span>' + esc(C.regla) + '</span></p>';

    /* productos para su hogar */
    $('#hogar-titulo').textContent = D.productos.titulo;
    $('#hogar-sub').textContent = D.productos.subtitulo;
    $('#productos').innerHTML = D.productos.lista.map(function (p, k) {
      return '<article class="producto aparece" style="transition-delay:' + (k * 70) + 'ms"><div class="producto__icono">' + PROD_ICO[p.id] + '</div><h3>' + esc(p.nombre) + '</h3><p>' + esc(p.texto) + '</p>' +
        (p.nota ? '<small>' + esc(p.nota) + '</small>' : '') + enlaceML(p.id, 'Ver en Mercado Libre', 'btn--chico') + '</article>';
    }).join('');

    /* contacto */
    var K = D.contacto;
    $('#contacto-caja').innerHTML =
      '<div><h2>' + esc(K.titulo) + '</h2><p>' + esc(K.texto) + '</p></div>' +
      '<div class="contacto__tels">' + TELS.map(function (t) {
        return '<div class="contacto__linea-tel"><strong>' + telBonito(t) + '</strong>' +
          '<a class="btn btn--hoja" href="' + telHref(t) + '" aria-label="Llamar al ' + telBonito(t) + '">' + ico('tel') + 'Llamar</a>' +
          '<a class="btn btn--whats" href="' + waHref(t) + '" target="_blank" rel="noopener" aria-label="WhatsApp al ' + telBonito(t) + '">' + ico('chat') + 'WhatsApp</a></div>';
      }).join('') + '</div>' +
      '<p class="contacto__linea">' + ico('tienda') + '<span>' + esc(K.enLinea) + (ML.tienda ? ' <a href="' + esc(ML.tienda) + '" target="_blank" rel="noopener">Ver nuestra tienda</a>' : '') + '</span></p>';

    /* pie */
    $('#pie-slogan').textContent = D.marca.slogan;
    var redes = [];
    if (ML.tienda) redes.push('<a href="' + esc(ML.tienda) + '" target="_blank" rel="noopener">Nuestra tienda en Mercado Libre</a>');
    TELS.forEach(function (t) { redes.push('<a href="' + telHref(t) + '">Tel. ' + telBonito(t) + '</a>'); redes.push('<a href="' + waHref(t) + '" target="_blank" rel="noopener">WhatsApp ' + telBonito(t) + '</a>'); });
    if (CFG.instagram) redes.push('<a href="' + esc(CFG.instagram) + '" target="_blank" rel="noopener">Instagram</a>');
    if (CFG.facebook) redes.push('<a href="' + esc(CFG.facebook) + '" target="_blank" rel="noopener">Facebook</a>');
    $('#pie-redes').innerHTML = redes.join('');
    $('#pie-avisos').innerHTML = D.avisos.concat([K.enLinea]).map(function (a) { return '<p>' + esc(a) + '</p>'; }).join('');
    $('#anio').textContent = new Date().getFullYear();

    pintarFiltros();
  }

  function pintarSaludo() {
    var mia = mascota(almacen.get('miMascota', ''));
    var s = $('#hero-saludo');
    if (mia) { s.textContent = '¡Hola de nuevo! ¿Cómo está tu ' + mia.nombre.toLowerCase() + '?'; s.hidden = false; }
    else s.hidden = true;
    $('#mi-mascota').innerHTML = mia
      ? '<a class="mi-mascota aparece visto" href="#/' + mia.id + '"><img src="' + URI[mia.id] + '" alt="" style="background:' + mia.fondo + '"><div><small>★ Tu mascota</small><strong>' + esc(mia.nombre) + '</strong></div><span class="flecha">' + ico('der') + '</span></a>'
      : '';
  }

  function pintarFiltros() {
    var grupos = ['Todos'];
    D.mascotas.forEach(function (m) { if (grupos.indexOf(m.grupo) < 0) grupos.push(m.grupo); });
    $('#filtros').innerHTML = grupos.map(function (g) {
      var et = g === 'Todos' ? '✨ Todos' : GRUPOS[g].emoji + ' ' + GRUPOS[g].plural;
      return '<button class="filtro" data-filtro="' + esc(g) + '" aria-pressed="' + (g === filtro) + '">' + et + '</button>';
    }).join('');
  }

  function pintarRejilla(animar) {
    var mia = almacen.get('miMascota', '');
    var lista = D.mascotas.filter(function (m) { return filtro === 'Todos' || m.grupo === filtro; });
    $('#rejilla').innerHTML = lista.map(function (m, k) {
      return '<a class="tarjeta aparece' + (animar ? '' : ' visto') + '" style="transition-delay:' + (k * 45) + 'ms" href="#/' + m.id + '">' +
        '<div class="tarjeta__arte" style="background:' + m.fondo + '"><img src="' + URI[m.id] + '" alt="Ilustración de ' + esc(m.nombre) + '"></div>' +
        '<div class="tarjeta__info"><h3>' + esc(m.nombre) + '</h3><p>' + GRUPOS[m.grupo].emoji + ' ' + esc(m.grupo) + '<span>' + (NIVEL[m.nivel] || '') + ' ' + esc(m.nivel) + '</span></p></div>' +
        (m.id === mia ? '<span class="tarjeta__estrella">★ Tuya</span>' : '') +
        '</a>';
    }).join('');
    if (animar) observar($('#rejilla'));
  }

  /* ---------- piezas compartidas de las guías ---------- */
  function cabeceraGuia(opciones) {
    return '<div class="detalle__top">' +
      '<a class="volver" href="' + opciones.volver + '">' + ico('izq') + esc(opciones.textoVolver) + '</a>' +
      '<div class="iconos">' +
      (opciones.estrella ? '<button class="icono-btn" data-accion="mia" aria-pressed="' + opciones.mia + '" aria-label="Guardar como mi mascota" title="Es mi mascota">' + ico('estrella') + '</button>' : '') +
      '<button class="icono-btn" data-accion="compartir" aria-label="Compartir esta guía" title="Compartir">' + ico('compartir') + '</button>' +
      '</div></div>';
  }
  function heroGuia(g, ilustracion, chips) {
    return '<div class="detalle__hero" style="background:' + g.fondo + '">' +
      '<div class="detalle__arte"><img src="' + URI[ilustracion] + '" alt="Ilustración de ' + esc(g.nombre) + '"></div>' +
      '<div class="detalle__nombre"><h1>' + esc(g.nombre) + '</h1><p class="cientifico">' + esc(g.cientifico) + '</p><p class="gancho">' + esc(g.gancho) + '</p></div>' +
      '<div class="detalle__chips">' + chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('') + '</div>' +
      '</div>';
  }
  function fichaGuia(ficha) {
    return '<div class="ficha">' + ficha.map(function (f) {
      return '<div class="dato-ficha">' + ico(f.icono) + '<small>' + esc(f.etiqueta) + '</small><strong>' + esc(f.valor) + '</strong></div>';
    }).join('') + '</div>';
  }
  function bloque(titulo, icono, color, cuerpo, clase) {
    return '<section class="bloque' + (clase ? ' ' + clase : '') + '"><h2><span class="bolita" style="background:' + color + '">' + ico(icono) + '</span>' + esc(titulo) + '</h2>' + cuerpo + '</section>';
  }
  function avisoVeterinario() {
    return D.avisoCuidados ? '<p class="nota-veterinario">' + ico('estetoscopio') + '<span>' + esc(D.avisoCuidados) + '</span></p>' : '';
  }
  function bloqueVideo(v, titulo) {
    return v ? bloque(titulo, 'video', 'var(--miel)',
      '<p>' + esc(v.titulo) + '</p><video controls playsinline preload="none" poster="' + esc(v.poster) + '"><source src="' + esc(v.archivo) + '" type="video/mp4">Tu navegador no puede reproducir este video.</video>',
      'bloque--video') : '';
  }
  function lista(items) { return '<ul>' + items.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>'; }
  function sorpresa(dato) {
    return '<button class="sorpresa" data-accion="sorpresa" aria-expanded="false">' +
      '<span class="sorpresa__titulo">🤯 ¿Sabías que…?</span>' +
      '<span class="pista">Toca para descubrir' + ico('der') + '</span>' +
      '<span class="revelado"><span>' + esc(dato) + '</span></span></button>';
  }
  function errorComun(texto) {
    return '<section class="bloque error"><h2><span class="bolita">' + ico('alerta') + '</span>El error más común</h2><p>' + esc(texto) + '</p></section>';
  }
  function vecino(href, img, fondo, etiqueta, nombre, sig) {
    return '<a class="vecino' + (sig ? ' vecino--sig' : '') + '" href="' + href + '"><img src="' + img + '" alt="" style="background:' + (fondo || 'transparent') + ';border-radius:12px"><span><small>' + etiqueta + '</small><strong>' + esc(nombre) + '</strong></span></a>';
  }

  /* ---------- guía de una mascota ---------- */
  function pintarMascota(id) {
    var m = mascota(id);
    var k = D.mascotas.indexOf(m);
    var ant = D.mascotas[(k - 1 + D.mascotas.length) % D.mascotas.length];
    var sig = D.mascotas[(k + 1) % D.mascotas.length];
    var mia = almacen.get('miMascota', '') === id;
    var recs = (m.antojitos || []).map(function (r) { return { a: antojito(r.id), para: r.para }; }).filter(function (r) { return r.a; });

    var menu =
      '<div class="menu__linea"><small>¿Qué antojito le doy?</small><ul class="recs">' + recs.map(function (r) {
        return '<li class="rec"><img src="' + URI[r.a.ilustracion] + '" alt="" style="background:' + r.a.fondo + '"><div><strong>' + esc(r.a.nombre) + '</strong><span>' + esc(r.para) + '</span></div>' +
          (r.a.guia ? '<a class="rec__guia" href="#/' + r.a.guia + '" aria-label="Guía de la ' + esc(r.a.nombre.toLowerCase()) + '" title="Ver su guía">' + ico('der') + '</a>' : '') + '</li>';
      }).join('') + '</ul></div>' +
      '<div class="menu__linea"><small>¿Quién come moscas?</small><span>' + esc(m.menu.quien) + '</span></div>' +
      '<div class="menu__linea"><small>¿Cada cuándo?</small><span>' + esc(m.menu.frecuencia) + '</span></div>' +
      '<div class="menu__linea"><small>¿Cuántas?</small><span>' + esc(m.menu.porcion) + '</span></div>' +
      '<div class="semana"><small>' + esc(m.menu.semana.etiqueta) + ' (ejemplo)</small><div class="semana__dias">' + DIAS.map(function (d, j) {
        var si = !!m.menu.semana.dias[j];
        return '<div class="semana__dia' + (si ? ' si' : '') + '" aria-label="' + DIAS_LARGO[j] + (si ? ': come' : ': descansa') + '"><i>' + (si ? MOSCA : '') + '</i>' + d + '</div>';
      }).join('') + '</div></div>' +
      '<p class="tip">' + ico('foco') + '<span>' + esc(m.menu.tip) + '</span></p>';

    var video = bloqueVideo(m.video, 'Mírala en acción');

    var compras = recs.map(function (r, j) {
      return botonesCompra(r.a, j === 0 ? 'btn--antojito' : 'btn--claro', 'btn--claro');
    }).join('');

    var prods = (m.productos || []).map(function (pid) {
      var p = producto(pid);
      if (!p || !ML[pid]) return '';
      return '<a class="mini-producto" href="' + esc(ML[pid]) + '" target="_blank" rel="noopener">' + PROD_ICO[p.id] + '<span>' + esc(p.nombre) + '</span><span class="flecha">' + ico('der') + '</span></a>';
    }).join('');

    $('#vista-detalle').innerHTML =
      '<div class="contenedor vista-entra">' +
      cabeceraGuia({ volver: '#mascotas', textoVolver: 'Todas las mascotas', estrella: true, mia: mia }) +
      '<div class="detalle__grid">' +
      '<div class="detalle__lado">' +
      heroGuia(m, m.id, [GRUPOS[m.grupo].emoji + ' ' + esc(m.grupo), (NIVEL[m.nivel] || '') + ' ' + esc(m.nivel)]) +
      fichaGuia(m.ficha) +
      avisoVeterinario() +
      '</div>' +
      '<div class="detalle__contenido">' +
      bloque('Su menú de antojitos', 'menu', 'var(--antojito)', menu) +
      video +
      bloque('Su casa', 'casa', '#BDE8A1', lista(m.casa)) +
      bloque('¿Se puede cargar?', 'mano', '#BFE9E6', '<p>' + esc(m.manejo) + '</p>') +
      sorpresa(m.dato) +
      errorComun(m.error) +
      (m.nota ? '<p class="nota-legal">' + ico('escudo') + '<span>' + esc(m.nota) + '</span></p>' : '') +
      (compras ? '<section class="cta-mascota">' +
        '<img class="cta-mascota__taza" src="' + URI.isotipo + '" alt="">' +
        '<h2>¿Se acaban los antojitos?</h2>' +
        '<p>Resurte los de tu ' + esc(m.nombre.toLowerCase()) + ' en nuestra tienda de Mercado Libre.</p>' +
        '<div class="acciones">' + compras + '</div></section>' : '') +
      (prods ? bloque('Arma su hogar', 'casa', 'var(--leche)', '<div class="mini-productos">' + prods + '</div>') : '') +
      '<nav class="vecinos" aria-label="Otras mascotas">' +
      vecino('#/' + ant.id, URI[ant.id], ant.fondo, '← Anterior', ant.nombre, false) +
      vecino('#/' + sig.id, URI[sig.id], sig.fondo, 'Siguiente →', sig.nombre, true) +
      '</nav>' +
      '</div></div></div>';
  }

  /* ---------- guía de un antojito (moscas y grillo) ---------- */
  /* Moscas: primero se elige a dónde llegó el pedido (#/guia) y luego se abre su guía (#/guia/cdmx u #/guia/otro-estado) */
  var MODOS_ENVIO = ['local', 'foraneo'];
  var ICO_ENVIO = { local: 'casa', foraneo: 'camion' };
  function rutaEnvio(g, modo) { return '#/' + g.id + '/' + D.envio[modo].ruta; }
  function modoDeRuta(g, parte) {
    if (!g.envio || !D.envio) return '';
    return MODOS_ENVIO.filter(function (k) { return g.envio[k] && D.envio[k].ruta === parte; })[0] || '';
  }
  function chipsGuia(a, g) { return [iconoAntojito(a) + ' ' + esc(g.grupo), esc(a.apodo)]; }

  function pintarEleccionEnvio(id) {
    var g = guia(id);
    var a = antojito(g.antojito);
    var E = D.envio;
    $('#vista-detalle').innerHTML =
      '<div class="contenedor vista-entra">' +
      cabeceraGuia({ volver: '#antojitos', textoVolver: 'Todos los antojitos', estrella: false }) +
      '<div class="detalle__grid detalle__grid--eleccion">' +
      '<div class="detalle__lado">' + heroGuia(g, a.ilustracion, chipsGuia(a, g)) + '</div>' +
      '<section class="envio" id="envio">' +
      '<h2>' + esc(E.pregunta) + '</h2><p>' + esc(E.texto) + '</p>' +
      '<div class="envio__opciones">' + MODOS_ENVIO.filter(function (k) { return g.envio[k]; }).map(function (k) {
        return '<a class="envio__opcion" href="' + rutaEnvio(g, k) + '">' +
          '<span class="envio__icono">' + ico(ICO_ENVIO[k]) + '</span>' +
          '<span><strong>' + esc(E[k].titulo) + '</strong><small>' + esc(E[k].detalle) + '</small></span>' +
          '<span class="envio__flecha">' + ico('der') + '</span></a>';
      }).join('') + '</div></section>' +
      '</div></div>';
  }

  function cambioEnvio(g, modo) {
    var E = D.envio;
    return '<nav class="envio-cambio" id="envio-cambio" aria-label="' + esc(E.pregunta) + '">' +
      '<small>' + esc(E.etiquetaCambio || E.pregunta) + '</small>' +
      '<div class="envio-cambio__opciones">' + MODOS_ENVIO.filter(function (k) { return g.envio[k]; }).map(function (k) {
        var actual = k === modo;
        return '<a href="' + rutaEnvio(g, k) + '"' + (actual ? ' aria-current="page"' : '') + '>' +
          ico(actual ? 'check' : ICO_ENVIO[k]) + '<span>' + esc(E[k].titulo) + '</span></a>';
      }).join('') + '</div></nav>';
  }

  function pintarGuiaAntojito(id, modo) {
    var g = guia(id);
    var a = antojito(g.antojito);
    var G = D.guiasAntojitos;
    var otra = G[(G.indexOf(g) + 1) % G.length];
    var otraA = otra !== g ? antojito(otra.antojito) : null;
    var esMosca = !g.pasos;
    var envioContenido = g.envio && modo ? cambioEnvio(g, modo) + contenidoEnvio(g, modo) : '';
    var para = D.mascotas.map(function (m) {
      var r = (m.antojitos || []).filter(function (x) { return x.id === g.antojito; })[0];
      return r ? '<a class="para" href="#/' + m.id + '"><img src="' + URI[m.id] + '" alt="" style="background:' + m.fondo + '"><span><strong>' + esc(m.nombre) + '</strong><small>' + esc(r.para) + '</small></span></a>' : '';
    }).join('');
    var pasos = '<div class="pasos">' + (g.pasos || D.servir.pasos).map(function (p, k) {
      return '<article class="paso"><span class="paso__num" aria-hidden="true">' + (k + 1) + '</span><div class="paso__icono">' + PASOS_ICO[p.icono] + '</div><h3>' + esc(p.titulo) + '</h3><p>' + esc(p.texto) + '</p></article>';
    }).join('') + '</div>';
    var tienda = ML.tienda ? '<a class="btn btn--claro" href="' + esc(ML.tienda) + '" target="_blank" rel="noopener">' + ico('tienda') + 'Ver toda la tienda</a>' : '';

    $('#vista-detalle').innerHTML =
      '<div class="contenedor vista-entra">' +
      cabeceraGuia({ volver: '#antojitos', textoVolver: 'Todos los antojitos', estrella: false }) +
      '<div class="detalle__grid">' +
      '<div class="detalle__lado">' +
      heroGuia(g, a.ilustracion, chipsGuia(a, g)) +
      fichaGuia(g.ficha) +
      '</div>' +
      '<div class="detalle__contenido">' +
      envioContenido +
      bloqueVideo(g.video, 'Míralo en video') +
      (esMosca ? bloque('Cómo cuidar tu vaso', 'vaso', '#BDE8A1', lista(g.cuidados)) : '') +
      bloque(g.tituloPasos || D.servir.titulo, 'mano', 'var(--miel)', pasos + '<ul class="tips-servir">' + g.manejoTips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>') +
      (esMosca ? '' : bloque(g.tituloCuidados || 'Cómo cuidarlos', 'vaso', '#BDE8A1', lista(g.cuidados))) +
      (para ? bloque('¿Para quién es?', 'corazon', '#FFD3C4', '<div class="para-grid">' + para + '</div>') : '') +
      sorpresa(g.dato) +
      errorComun(g.error) +
      '<section class="cta-mascota">' +
      '<img class="cta-mascota__taza" src="' + URI.isotipo + '" alt="">' +
      '<h2>' + esc(g.ctaTitulo || '¿Se acaba tu vaso?') + '</h2>' +
      '<p>' + esc(g.ctaTexto || 'Resurte tu ' + a.nombre.toLowerCase() + ' en nuestra tienda de Mercado Libre.') + '</p>' +
      '<div class="acciones">' + (a.compras ? botonesCompra(a, 'btn--antojito', 'btn--antojito', 'Comprar ') : enlaceML(a.id, 'Comprar ' + a.nombre.toLowerCase(), 'btn--antojito')) + tienda + '</div></section>' +
      '<nav class="vecinos" aria-label="Otras guías">' +
      vecino('#mascotas', URI['rana-dardo'], mascota('rana-dardo').fondo, '← Volver', 'Las mascotas', false) +
      (otraA ? vecino('#/' + otra.id, URI[otraA.ilustracion], otra.fondo, 'Siguiente guía →', otra.nombre, true) : '') +
      '</nav>' +
      '</div></div></div>';
  }

  function contenidoEnvio(g, modo) {
    var m = g.envio[modo];
    return '<div class="envio__elegido">' + bloqueVideo(m.video, 'Míralo en video') +
      bloque(m.titulo, 'caja', '#FFD3C4', '<ol class="pasos-lista">' + m.pasos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>') + '</div>';
  }

  /* ---------- confeti para el dato curioso ---------- */
  function confeti(el) {
    var colores = ['#FF6B3D', '#FFC53D', '#8BD346', '#1FA8A0', '#FF8FA3', '#C98A4B'];
    for (var i = 0; i < 16; i++) {
      var c = document.createElement('span');
      c.className = 'confeti';
      c.style.left = (20 + Math.random() * 60) + '%';
      c.style.top = '40%';
      c.style.background = colores[i % colores.length];
      c.style.setProperty('--x', (Math.random() * 220 - 110) + 'px');
      c.style.setProperty('--y', (Math.random() * -120 - 20) + 'px');
      c.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
      el.appendChild(c);
      setTimeout(c.remove.bind(c), 1000);
    }
  }

  /* ---------- rutas: #/id abre la guía de una mascota o de una mosca ---------- */
  var vistaInicio = $('#vista-inicio');
  var vistaDetalle = $('#vista-detalle');
  var primeraVez = true;

  /* salto inmediato (sin el desplazamiento suave de la página) */
  function irA(y) {
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
    catch (e) {
      var raiz = document.documentElement;
      raiz.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      raiz.style.scrollBehavior = '';
    }
  }
  function subir() { irA(0); }
  function alturaEn(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function ruta() {
    var h = decodeURIComponent(location.hash || '');
    if (h.indexOf('#/') === 0) {
      var partes = h.slice(2).split('/');
      var id = partes[0];
      var g = guia(id);
      if (mascota(id)) { mostrarDetalle(mascota(id).nombre, function () { pintarMascota(id); }); return; }
      if (g && g.envio) {
        var modo = modoDeRuta(g, partes[1]);
        if (!modo) { mostrarDetalle(g.nombre, function () { pintarEleccionEnvio(id); }); return; }
        mostrarDetalle(g.nombre + ' · ' + D.envio[modo].titulo, function () { pintarGuiaAntojito(id, modo); }, '#envio-cambio');
        return;
      }
      if (g) { mostrarDetalle(g.nombre, function () { pintarGuiaAntojito(id); }); return; }
    }
    mostrarInicio(h);
  }
  /* ancla: en celular (una sola columna) se baja directo a esa parte, por ejemplo al desempaque elegido */
  function mostrarDetalle(nombre, pintar, ancla) {
    pintar();
    vistaInicio.hidden = true;
    vistaDetalle.hidden = false;
    document.title = nombre + ' · CAPUCHINOCUCARACHINO';
    subir();
    var destino = ancla && window.matchMedia('(max-width: 899px)').matches ? $(ancla) : null;
    var barra = $('.barra');
    if (destino) irA(alturaEn(destino) - (barra ? barra.offsetHeight : 0) - 10);
    revisarFlotante();
  }
  function mostrarInicio(h) {
    var venia = !vistaDetalle.hidden;
    vistaDetalle.hidden = true;
    vistaDetalle.innerHTML = '';
    vistaInicio.hidden = false;
    document.title = TITULO;
    pintarSaludo();
    pintarRejilla(primeraVez);
    primeraVez = false;
    var destino = h && h.length > 1 ? document.getElementById(h.slice(1)) : null;
    if (destino) {
      requestAnimationFrame(function () { destino.scrollIntoView({ behavior: venia ? 'auto' : 'smooth', block: 'start' }); });
    } else if (venia) {
      subir();
    }
    revisarFlotante();
  }

  /* ---------- interacción ---------- */
  var chipGuias = $('#hero-etiqueta');
  var menuGuias = $('#hero-guias');
  function menuAbierto(abrir) {
    chipGuias.setAttribute('aria-expanded', String(abrir));
    menuGuias.hidden = !abrir;
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menuGuias.hidden) { menuAbierto(false); chipGuias.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('#hero-etiqueta')) { menuAbierto(menuGuias.hidden); return; }
    if (!menuGuias.hidden && !e.target.closest('#hero-guias') || e.target.closest('.hero-guia')) menuAbierto(false);
    var f = e.target.closest('[data-filtro]');
    if (f) {
      filtro = f.getAttribute('data-filtro');
      $$('#filtros .filtro').forEach(function (b) { b.setAttribute('aria-pressed', String(b === f)); });
      pintarRejilla(true);
      return;
    }
    var b = e.target.closest('[data-accion]');
    if (!b) return;
    var accion = b.getAttribute('data-accion');

    if (accion === 'mia') {
      var id = location.hash.slice(2);
      if (almacen.get('miMascota', '') === id) { almacen.quitar('miMascota'); b.setAttribute('aria-pressed', 'false'); toast('Ya no está marcada como tu mascota'); }
      else { almacen.set('miMascota', id); b.setAttribute('aria-pressed', 'true'); toast('★ Guardada: la verás primero cada vez que entres'); }
    }
    else if (accion === 'compartir') {
      var datos = { title: document.title, text: 'Mira esta guía de cuidados 🪰', url: location.href };
      if (navigator.share) { navigator.share(datos).catch(function () { }); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(location.href).then(function () { toast('Enlace copiado'); }); }
      else { toast(location.href); }
    }
    else if (accion === 'sorpresa') {
      var abierta = b.classList.toggle('abierta');
      b.setAttribute('aria-expanded', String(abierta));
      if (abierta) confeti(b);
    }
  });

  /* ---------- aparición al hacer scroll ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function observar(raiz) {
    $$('.aparece:not(.visto)', raiz).forEach(function (el) {
      if (io) io.observe(el); else el.classList.add('visto');
    });
  }

  /* ---------- botón flotante ---------- */
  var flotante = $('#flotante');
  var pendiente = false;
  function revisarFlotante() {
    var seccion = $('#antojitos');
    var enVista = false;
    if (!vistaInicio.hidden && seccion) {
      var r = seccion.getBoundingClientRect();
      enVista = r.top < window.innerHeight && r.bottom > 0;
    }
    flotante.classList.toggle('visible', window.scrollY > 380 && !enVista);
  }
  window.addEventListener('scroll', function () {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; revisarFlotante(); });
  }, { passive: true });

  /* ---------- invitación a dejar reseña (grillo, mosca y araña saltarina se turnan) ---------- */
  var R = D.resenas;
  var bichito = $('#bichito');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ANIMALES = [
    { id: 'grillo', img: 'grillo', nombre: 'Grillo', entradas: ['brinco', 'rebote'] },
    { id: 'mosca', img: 'mosca-melanogaster', nombre: 'Mosca', entradas: ['camina', 'asoma'] },
    { id: 'arana', img: 'arana-saltarina', nombre: 'Araña saltarina', entradas: ['hilo', 'salto'] }
  ];
  var ultimo = -1, timerBichito, timerSalida;
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function programarBichito(seg) {
    clearTimeout(timerBichito);
    timerBichito = setTimeout(mostrarBichito, seg * 1000);
  }
  function mostrarBichito() {
    if (!R || document.hidden || Date.now() < almacen.get('resenaHasta', 0)) { programarBichito(30); return; }
    var k; do { k = Math.floor(Math.random() * ANIMALES.length); } while (k === ultimo);
    ultimo = k;
    var a = ANIMALES[k];
    var entrada = reduce ? 'suave' : azar(a.entradas);
    bichito.className = 'bichito bichito--' + a.id;
    bichito.innerHTML =
      '<div class="bichito__animal anim-' + entrada + '"><img src="' + URI[a.img] + '" alt=""></div>' +
      '<div class="bichito__globo" role="status">' +
      '<button class="bichito__cerrar" data-accion="bichito-cerrar" aria-label="Cerrar invitación">×</button>' +
      '<small>' + esc(a.nombre) + ' dice:</small>' +
      '<p>' + esc(azar(R.mensajes[a.id])) + '</p>' +
      '<a class="btn btn--antojito btn--chico" href="' + esc(R.enlace) + '" target="_blank" rel="noopener" data-accion="bichito-resena">⭐ ' + esc(R.boton) + '</a>' +
      '<span class="bichito__ayuda">' + esc(R.ayuda) + '</span></div>';
    bichito.hidden = false;
    void bichito.offsetWidth;
    bichito.classList.add('visible');
    clearTimeout(timerSalida);
    timerSalida = setTimeout(function () { ocultarBichito(45 + Math.random() * 30); }, 14000);
  }
  function ocultarBichito(proxima) {
    clearTimeout(timerSalida);
    if (bichito.hidden) { programarBichito(proxima); return; }
    bichito.classList.remove('visible');
    bichito.classList.add('saliendo');
    setTimeout(function () { bichito.hidden = true; bichito.className = 'bichito'; bichito.innerHTML = ''; }, 650);
    programarBichito(proxima);
  }
  bichito.addEventListener('mouseenter', function () { clearTimeout(timerSalida); });
  bichito.addEventListener('mouseleave', function () { timerSalida = setTimeout(function () { ocultarBichito(45 + Math.random() * 30); }, 6000); });
  bichito.addEventListener('click', function (e) {
    var b = e.target.closest('[data-accion]');
    if (!b) return;
    if (b.getAttribute('data-accion') === 'bichito-cerrar') ocultarBichito(120);
    if (b.getAttribute('data-accion') === 'bichito-resena') {
      almacen.set('resenaHasta', Date.now() + 3 * 24 * 3600 * 1000);
      ocultarBichito(60);
    }
  });
  if (R) programarBichito(12);

  /* ---------- arranque ---------- */
  pintarFijos();
  window.addEventListener('hashchange', ruta);
  ruta();
  observar(document);
})();
