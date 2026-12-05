/* =========================================================
   script.js · C.A.S.M. — La Ciudadela
   Sin dependencias externas. Todo vive dentro de una IIFE.
   ========================================================= */
(() => {
  'use strict';

  /* ---------- CONFIGURACIÓN ---------- */
  // Número para el botón "Enviar por WhatsApp" (formato internacional, sin + ni espacios).
  // Si queda vacío, WhatsApp deja elegir el contacto.
  const CONFIG = { whatsapp: '' }; // ej: '5493810000000'

  /* ---------- DATOS EDITABLES (migrables a API/DB) ---------- */
  const NOTICIAS = [
    { c: "Institucional", f: "20 dic 2026", t: "Abrió la campaña de nuevos socios", g: "#D31118,#121212", img: "imagenes/solosocios2.png", alt: "Campaña de nuevos socios" },
    { c: "Fútbol Masculino", f: "18 dic 2026", t: "El Santo se prepara para el próximo duelo", g: "#121212,#D31118", img: "imagenes/orfila.jpg", alt: "Orfila pasa la escoba" },
    { c: "Obras", f: "15 dic 2026", t: "Mejoras en las tribunas de La Ciudadela", g: "#8f0b10,#fff", img: "imagenes/proyectobutacas.jpg", alt: "¿Se viene la Pelle con butacas?" },
    { c: "Institucional", f: "12 dic 2026", t: "Nueva tienda oficial: beneficios para socios", g: "#D31118,#8f0b10", img: "imagenes/camisetaventa.jpg", alt: "Tienda oficial del club" }
  ];
  const PLANES = [
    { n: "Socio Popular", p: "No disponible", a: "Admisión: $ 0.000", b: ["Acceso a tribuna popular", "Descuentos en tienda oficial", "Carnet digital"] },
    { n: "Socio Pleno / Platea", p: "$ 25.000", a: "Admisión: $ 0.000", best: 1, b: ["Acceso a platea", "Descuentos en tienda oficial", "Carnet digital y físico", "Voto en asambleas", "Prioridad en eventos"] },
    { n: "Socio Plenario", p: "No disponible", a: "Sin distinción de edad", b: ["Beneficios digitales", "Prioridad en compra de entradas", "Sorteos exclusivos", "Desde cualquier provincia"] }
  ];
  const TABLA = [ /* [equipo, PJ, G, E, P, GF, GC] */
    ["San Martín (T)", 30, 16, 8, 6, 42, 24], ["Equipo B", 30, 15, 9, 6, 38, 22], ["Equipo C", 30, 14, 8, 8, 35, 27],
    ["Equipo D", 30, 12, 12, 6, 31, 25], ["Equipo E", 30, 12, 8, 10, 33, 30], ["Equipo F", 30, 10, 10, 10, 28, 28], ["Equipo G", 30, 8, 9, 13, 22, 34]
  ];

  // url: https://www.youtube.com/embed/ID | https://player.twitch.tv/?channel=CANAL&parent=TU_DOMINIO
  const STREAM = { live: false, proximo: "Fecha y hora a confirmar", url: "" };

  /* ---------- UTILIDADES ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const money = n => '$ ' + Number(n).toLocaleString('es-AR');
  const svgUri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
  }

  /* ---------- IMÁGENES FALTANTES (fallback) ---------- */
  // Placeholder discreto con los colores del club
  function placeholder(label) {
    const t = esc((label || 'Foto pendiente').slice(0, 42));
    return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D31118"/><stop offset="1" stop-color="#121212"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><g fill="#fff" font-family="Arial,sans-serif" text-anchor="middle"><text x="200" y="190" font-size="30" font-weight="700" letter-spacing="3">C.A.S.M.</text><text x="200" y="228" font-size="15" opacity=".85">Foto pendiente</text><text x="200" y="256" font-size="12" opacity=".65">${t}</text></g></svg>`);
  }
  // data-fallback="hide" → imagen decorativa: se oculta y se ve el fondo/degradado
  function fallback(img) {
    if (img.dataset.fb) return; // evita bucles
    img.dataset.fb = '1';
    if (img.dataset.fallback === 'hide') { img.style.display = 'none'; return; }
    img.src = placeholder(img.alt);
  }
  window.addEventListener('error', e => { if (e.target instanceof HTMLImageElement) fallback(e.target); }, true);
  const revisarImagenes = () => $$('img').forEach(i => { if (i.getAttribute('src') && i.complete && i.naturalWidth === 0) fallback(i); });

  /* ---------- MENÚ MÓVIL ---------- */
  const burger = $('#burger'), mob = $('#mob');
  const toggleMenu = open => { mob.hidden = !open; burger.setAttribute('aria-expanded', String(open)); };
  burger.addEventListener('click', () => toggleMenu(mob.hidden));
  mob.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });

  
  
  /* ---------- NOTICIAS ---------- */
  $('#news').innerHTML = NOTICIAS.map(n => `
    <article class="news-card rv">
      <div class="news-card__media" style="background:linear-gradient(135deg,${n.g})">
        <img src="${esc(n.img)}" alt="${esc(n.alt)}" loading="lazy" data-fallback="hide">
      </div>
      <div class="news-card__body">
        <span class="h badge">${esc(n.c)}</span>
        <div class="news-card__date">${esc(n.f)}</div>
        <h3>${esc(n.t)}</h3>
        <a href="#" class="h news-card__more">Leer más →</a>
      </div>
    </article>`).join('');

 

    /* ---------- PLANES ---------- */
  $('#plans').innerHTML = PLANES.map(p => `
    <div class="plan rv ${p.best ? 'plan--best' : ''}">
      ${p.best ? '<span class="h plan__ribbon">Más elegida</span>' : ''}
      <h3 class="h">${esc(p.n)}</h3>
      <div class="h plan__price">${esc(p.p)}<small> /mes</small></div>
      <div class="plan__admission">${esc(p.a)}</div>
      <ul>${p.b.map(x => `<li>✔️ ${esc(x)}</li>`).join('')}</ul>
      <a href="#asociate" class="btn" data-alta="${esc(p.n)}">Asociarme ahora</a>
    </div>`).join('');
  // TODO: conectar acá tu formulario de pago o alta
  const alta = plan => toast('Conectá acá tu formulario de pago o alta: ' + plan);

  /* ---------- TABLA DE POSICIONES ---------- */
  $('#tbody').innerHTML = TABLA
    .map(r => ({ n: r[0], pj: r[1], g: r[2], e: r[3], p: r[4], gf: r[5], gc: r[6], pts: r[2] * 3 + r[3], dg: r[5] - r[6] }))
    .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf)
    .map((t, i) => `<tr class="${t.n.startsWith('San Martín') ? 'row--club' : ''}"><td>${i + 1}</td><td class="left">${esc(t.n)}</td><td>${t.pj}</td><td>${t.g}</td><td>${t.e}</td><td>${t.p}</td><td>${t.gf}</td><td>${t.gc}</td><td>${t.dg > 0 ? '+' : ''}${t.dg}</td><td><b>${t.pts}</b></td></tr>`)
    .join('');

  /* ---------- STREAMING ---------- */
  const live = $('#live');
  live.textContent = STREAM.live ? '🔴 EN VIVO' : 'Próximo stream: ' + STREAM.proximo;
  live.classList.toggle('is-live', STREAM.live);
  $('#player').outerHTML = STREAM.url
    ? `<iframe src="${esc(STREAM.url)}" allowfullscreen title="Transmisión"></iframe>`
    : '<div><div class="h" style="font-size:1.875rem">Transmisión en breve</div><p>Pegá la URL de embed de YouTube, Twitch o Kick en STREAM.url</p></div>';

  /* ---------- CARRUSEL ---------- */
  (() => {
    const tr = $('#track'), n = tr.children.length, dots = $('#dots'), car = $('#car');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, timer, x0 = null;
    dots.innerHTML = [...Array(n)].map((_, k) => `<button type="button" class="dot" aria-label="Ir a la imagen ${k + 1}"></button>`).join('');
    const go = k => {
      i = (k + n) % n;
      tr.style.transform = `translateX(-${i * 100}%)`;
      [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
    };
    const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), 5000); };
    [...dots.children].forEach((d, k) => d.addEventListener('click', () => { go(k); auto(); }));
    $('#prev').addEventListener('click', () => { go(i - 1); auto(); });
    $('#next').addEventListener('click', () => { go(i + 1); auto(); });
    car.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0;
      if (Math.abs(d) > 40) { go(i + (d < 0 ? 1 : -1)); auto(); }
      x0 = null;
    });
    go(0); auto();
  })();

  /* ---------- INDUMENTARIA: FILTROS Y BUSCADOR ---------- */
  const grid = $('#prendas'), chips = $('#chips'), qIn = $('#q'), countEl = $('#count'), emptyEl = $('#empty');
  // Cada filtro agrupa una o más categorías de prenda
  const GRUPOS = { todos: null, camisetas: ['Titular', 'Alternativa'], retro: ['Retro'], abrigo: ['Abrigo', 'Entrenamiento'] };
  const TALLES = ['xs', 's', 'm', 'l', 'xl', 'xxl'];
  const estado = { filtro: 'todos', q: '' };

  function aplicarFiltros() {
    const grupo = GRUPOS[estado.filtro];
    const tokens = norm(estado.q).split(/\s+/).filter(Boolean);
    let visibles = 0;
    $$('.prenda', grid).forEach(card => {
      const d = card.dataset, talle = norm(d.talle);
      const texto = norm(`${d.nombre} ${d.cat} ${d.estado} talle ${d.talle}`);
      const okCat = !grupo || grupo.includes(d.cat);
      // Si el término es un talle (S, M, L, XL...) se compara exacto; si no, se busca dentro del texto
      const okTxt = tokens.every(t => TALLES.includes(t) ? talle === t : texto.includes(t));
      card.hidden = !(okCat && okTxt);
      if (okCat && okTxt) visibles++;
    });
    countEl.textContent = `${visibles} ${visibles === 1 ? 'prenda' : 'prendas'}`;
    emptyEl.hidden = visibles > 0;
  }
  function marcarChips() {
    $$('.chip', chips).forEach(c => {
      const on = c.dataset.filter === estado.filtro;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
  }
  chips.addEventListener('click', e => {
    const c = e.target.closest('.chip');
    if (!c) return;
    estado.filtro = c.dataset.filter;
    marcarChips(); aplicarFiltros();
  });
  qIn.addEventListener('input', () => { estado.q = qIn.value; aplicarFiltros(); });

  /* ---------- INDUMENTARIA: ALTA / CONSULTA (MODAL) ---------- */
  const modal = $('#modal'), form = $('#form'), msgEl = $('#msg');
  let lastFocus = null, fotoPrenda = null;

  const modo = () => form.elements.modo.value;
  function datos() {
    const f = form.elements;
    return {
      modo: modo(), nombre: f.nombre.value.trim(), cat: f.cat.value, talle: f.talle.value, estado: f.estado.value,
      precio: f.precio.value, contacto: f.contacto.value.trim(), tel: f.tel.value.trim(), notas: f.notas.value.trim()
    };
  }
  function mensaje(d) {
    const precio = d.precio ? money(d.precio) : 'a convenir';
    const firma = `${d.contacto || 'Sin nombre'}${d.tel ? ' · ' + d.tel : ''}`;
    const detalle = d.notas ? `• Detalle: ${d.notas}\n` : '';
    const ficha = `• Prenda: ${d.nombre || '(sin nombre)'}\n• Categoría: ${d.cat}\n• Talle: ${d.talle}\n• Estado: ${d.estado}\n• Precio: ${precio}\n${detalle}`;
    return d.modo === 'publicar'
      ? `¡Hola! Quiero publicar una prenda del Santo:\n${ficha}Contacto: ${firma}`
      : `¡Hola! Me interesa esta prenda del Santo:\n${ficha}¿Sigue disponible? Contacto: ${firma}`;
  }
  function actualizarModo() {
    const pub = modo() === 'publicar';
    $$('[data-solo-publicar]', form).forEach(el => { el.hidden = !pub; });
    $('#btn-publicar').hidden = !pub;
    $('#lbl-precio').textContent = pub ? 'Precio (ARS)' : 'Precio publicado / tu oferta (ARS)';
    msgEl.value = mensaje(datos());
  }
  function abrirModal(m = 'publicar', pre = {}) {
    form.reset();
    fotoPrenda = null;
    form.elements.modo.value = m;
    ['nombre', 'cat', 'talle', 'estado', 'precio'].forEach(k => { if (pre[k] !== undefined) form.elements[k].value = pre[k]; });
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    actualizarModo();
    (m === 'publicar' ? form.elements.nombre : form.elements.contacto).focus();
  }
  function cerrarModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }

  form.addEventListener('input', actualizarModo);
  form.addEventListener('change', actualizarModo);
  $('#foto').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f || !f.type.startsWith('image/')) { fotoPrenda = null; return; }
    const r = new FileReader();
    r.onload = ev => { fotoPrenda = ev.target.result; };
    r.readAsDataURL(f);
  });

  async function copiar(txt) {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch { msgEl.select(); try { return document.execCommand('copy'); } catch { return false; } }
  }
  $('#btn-copiar').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    toast(await copiar(msgEl.value) ? 'Mensaje copiado ✔️' : 'No se pudo copiar: seleccioná el texto y copialo a mano');
  });
  $('#btn-wsp').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msgEl.value)}`;
    window.open(url, '_blank', 'noopener');
  });

  // TODO backend: enviar la prenda a tu API y devolver el registro guardado
  function guardarPrenda(p) { /* fetch('/api/prendas', { method: 'POST', body: JSON.stringify(p) }) */ return p; }

  // Crea una tarjeta con la misma estructura que las del HTML (sin innerHTML con datos del usuario)
  function crearCard(p) {
    const art = document.createElement('article');
    art.className = 'prenda prenda--nueva';
    Object.assign(art.dataset, { nombre: p.nombre, cat: p.cat, talle: p.talle, estado: p.estado, precio: p.precio || '' });

    const media = document.createElement('div'); media.className = 'prenda__media';
    const img = new Image();
    img.alt = `${p.nombre} (${p.cat}, talle ${p.talle})`;
    img.src = p.foto || placeholder(p.nombre);
    const est = document.createElement('span'); est.className = 'tag tag--estado'; est.dataset.estado = p.estado; est.textContent = p.estado;
    media.append(img, est);

    const body = document.createElement('div'); body.className = 'prenda__body';
    const cat = document.createElement('span'); cat.className = 'tag tag--cat'; cat.textContent = p.cat;
    const h = document.createElement('h3'); h.textContent = p.nombre;
    const meta = document.createElement('p'); meta.className = 'prenda__meta';
    meta.innerHTML = `Talle <b>${esc(p.talle)}</b> · Tu publicación (demo)`;
    const price = document.createElement('p'); price.className = 'prenda__price'; price.textContent = p.precio ? money(p.precio) : 'A convenir';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn--block btn--sm'; btn.dataset.consultar = ''; btn.textContent = 'Consultar';
    body.append(cat, h, meta, price, btn);

    art.append(media, body);
    return art;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (modo() === 'consultar') { toast(await copiar(msgEl.value) ? 'Mensaje copiado ✔️' : 'No se pudo copiar el mensaje'); return; }
    const d = datos();
    const card = crearCard(guardarPrenda({ ...d, foto: fotoPrenda }));
    grid.prepend(card);
    // Mostramos todo para que se vea la prenda recién publicada
    estado.filtro = 'todos'; estado.q = ''; qIn.value = '';
    marcarChips(); aplicarFiltros();
    cerrarModal();
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('Prenda publicada en esta vista (demo: no se guarda al recargar)');
  });

  // Foco atrapado dentro del modal y cierre con Esc
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { cerrarModal(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('button, [href], input:not([type=hidden]), select, textarea', modal).filter(el => !el.disabled && !el.closest('[hidden]'));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- CLICS DELEGADOS ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-modal-open]')) { abrirModal('publicar'); return; }
    if (t.closest('[data-modal-close]')) { cerrarModal(); return; }
    const consultar = t.closest('[data-consultar]');
    if (consultar) {
      const c = consultar.closest('.prenda').dataset;
      abrirModal('consultar', { nombre: c.nombre, cat: c.cat, talle: c.talle, estado: c.estado, precio: c.precio });
      return;
    }
    const plan = t.closest('[data-alta]');
    if (plan) { e.preventDefault(); alta(plan.dataset.alta); }
  });

  /* ---------- GALERÍA: ARRASTRAR Y SOLTAR + VISTA PREVIA ---------- */
  let foto = null;
  const mural = $('#mural'), drop = $('#drop');

  function leer(f) {
    if (!f || !f.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = e => {
      foto = e.target.result;
      $('#prv').src = foto; $('#prv').hidden = false;
      $('#dtxt').textContent = f.name;
    };
    r.readAsDataURL(f);
  }
  $('#file').addEventListener('change', e => leer(e.target.files[0]));
  ['dragenter', 'dragover'].forEach(v => drop.addEventListener(v, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(v => drop.addEventListener(v, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => leer(e.dataTransfer.files[0]));

  function agregar(src, nombre) {
    const fig = document.createElement('figure');
    const im = new Image(); im.src = src; im.alt = 'Foto de ' + nombre; im.loading = 'lazy';
    const cap = document.createElement('figcaption'); cap.className = 'h'; cap.textContent = nombre;
    fig.append(im, cap);
    mural.prepend(fig);
  }
  function subirFoto(src, nombre) { /* TODO backend: fetch('/api/fotos', { method: 'POST', body: ... }) */ agregar(src, nombre); }

  $('#up').addEventListener('click', () => {
    if (!foto) { toast('Elegí una foto primero'); return; }
    subirFoto(foto, $('#nick').value.trim() || 'Hincha del Santo');
    foto = null;
    $('#prv').hidden = true;
    $('#dtxt').textContent = '¡Foto subida! Subí otra si querés';
    $('#nick').value = '';
  });

  // Mosaico inicial (placeholders de color)
  ['#D31118,#121212', '#121212,#D31118', '#ffffff,#D31118', '#8f0b10,#121212', '#D31118,#ffffff', '#121212,#8f0b10'].forEach((g, k) => {
    const [a, b] = g.split(',');
    const h = k % 2 ? 400 : 300;
    agregar(svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="${h}"><defs><linearGradient id="a"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>`), 'Hincha ' + (k + 1));
  });

  /* ---------- ANIMACIONES AL HACER SCROLL ---------- */
  const rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    }), { threshold: .15 });
    rv.forEach(el => io.observe(el));
  } else {
    rv.forEach(el => el.classList.add('on'));
  }

  /* ---------- INICIO ---------- */
  aplicarFiltros();
  revisarImagenes();
  window.addEventListener('load', revisarImagenes);
})();

/* ---------- CARRUSEL + ENCUESTA ---------- */
  (() => {
    const tr = $('#track'), n = tr.children.length, dots = $('#dots'), car = $('#car');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, timer, x0 = null, pausado = false;

    dots.innerHTML = [...Array(n)].map((_, k) => `<button type="button" class="dot" aria-label="Ir a la diapositiva ${k + 1}"></button>`).join('');
    const go = k => {
      i = (k + n) % n;
      tr.style.transform = `translateX(-${i * 100}%)`;
      [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
    };
    const auto = () => {
      clearInterval(timer);
      if (!reduce && !pausado) timer = setInterval(() => go(i + 1), 5000);
    };

    [...dots.children].forEach((d, k) => d.addEventListener('click', () => { go(k); auto(); }));
    $('#prev').addEventListener('click', () => { go(i - 1); auto(); });
    $('#next').addEventListener('click', () => { go(i + 1); auto(); });

    car.addEventListener('mouseenter', () => { pausado = true; clearInterval(timer); });
    car.addEventListener('mouseleave', () => { pausado = false; auto(); });

    car.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0;
      if (Math.abs(d) > 40) { go(i + (d < 0 ? 1 : -1)); auto(); }
      x0 = null;
    });

    /* --- Votación interactiva --- */
    const STORAGE_KEY = 'casm_poll_butacas_v1';
    // Conteo inicial ilustrativo (podés conectarlo a Firebase/API más adelante)
    const votosBase = [142, 68, 29];
    const btns = $$('.poll-opt', car);
    const meta = $('#poll-meta');

    let estadoVoto = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');

    function renderEncuesta() {
      const conteo = [...votosBase];
      if (estadoVoto !== null) conteo[estadoVoto]++;
      const total = conteo.reduce((a, b) => a + b, 0);

      btns.forEach((btn, idx) => {
        const pct = total ? Math.round((conteo[idx] / total) * 100) : 0;
        const yaVoto = estadoVoto !== null;
        btn.disabled = yaVoto;
        btn.classList.toggle('is-picked', estadoVoto === idx);
        $('.poll-opt__pct', btn).textContent = yaVoto ? `${pct}%` : '';
        $('.poll-opt__bar', btn).style.width = yaVoto ? `${pct}%` : '0%';
      });

      if (estadoVoto !== null) {
        meta.textContent = `¡Gracias por votar! · ${total} votos registrados`;
      }
    }

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (estadoVoto !== null) return;
        estadoVoto = Number(btn.dataset.opt);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(estadoVoto));
        renderEncuesta();
        toast('¡Tu voto fue registrado! 🔴⚪');
      });
    });

    renderEncuesta();
    go(0);
    auto();
  })();