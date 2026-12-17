/* Página de estado de SiestaOS: lee el JSON público del monitoreo y lo pinta con la marca.
   Sin dependencias, sin rastreadores. Refresca cada 60 s. */
(() => {
  'use strict';

  const FUENTE = 'https://siestaos.betteruptime.com/index.json';
  const RESPALDO = 'https://siestaos.betteruptime.com';
  const SOPORTE = 'support@siestaos.ai';
  const CADA_MS = 60000;
  const TIEMPO_MAX_MS = 10000;
  const DIAS = 90;
  // Solo para mostrar la estructura mientras carga o si el JSON no responde.
  const CONOCIDOS = [
    { es: 'Sitio web', en: 'Website', dominio: 'siestaos.ai' },
    { es: 'App', en: 'App', dominio: 'app.siestaos.ai' },
    { es: 'API', en: 'API', dominio: 'api.siestaos.ai' }
  ];

  const T = {
    es: {
      doc: 'Estado de SiestaOS',
      soporte: 'Contactar soporte',
      cargando: 'Consultando el estado…',
      conectando: 'Conectando…',
      servicios: 'Servicios',
      'nota-servicios': 'Disponibilidad diaria',
      'mant-programados': 'Mantenimientos programados',
      'incidentes-recientes': 'Incidentes recientes',
      'g-operational': 'Todos los sistemas funcionan con normalidad',
      'g-degraded': 'Algunos servicios van más lentos de lo normal',
      'g-downtime': 'Algunos servicios presentan una interrupción',
      'g-maintenance': 'Estamos haciendo mantenimiento',
      'g-sin-datos': 'Sin datos en vivo',
      'sin-datos-texto': 'No pudimos consultar el estado en este momento. Mira la página de respaldo o escríbenos.',
      'ver-respaldo': 'Ver página de respaldo',
      reintentar: 'Reintentar',
      escribir: 'Escribir a soporte',
      actualizado: 'Actualizado {t}',
      cada: 'se actualiza cada minuto',
      'aviso-viejo': 'No recibimos datos en vivo desde las {h}; lo que ves puede no estar al día. Consulta la {a}.',
      'pagina-respaldo': 'página de respaldo',
      'e-operational': 'Operativo',
      'e-degraded': 'Degradado',
      'e-downtime': 'Fuera de servicio',
      'e-maintenance': 'Mantenimiento',
      'e-not_monitored': 'Sin datos',
      'e-resolved': 'Resuelto',
      'l-not_monitored': 'Sin monitoreo',
      d90: 'Hace 90 días', d60: 'Hace 60 días', d30: 'Hace 30 días', hoy: 'Hoy',
      disponibilidad: '{p} disponibilidad',
      'sin-disp': 'Sin datos aún',
      'tt-ok': 'Sin incidentes',
      'tt-sin': 'Sin monitoreo ese día',
      'tt-caido': 'Fuera de servicio: {d}',
      'tt-degradado': 'Rendimiento degradado',
      'tt-mant': 'Mantenimiento: {d}',
      'menos-1min': 'menos de 1 min',
      'et-incidente': 'Incidente en curso',
      'et-mant-curso': 'Mantenimiento en curso',
      'et-mant-prog': 'Mantenimiento programado',
      'et-resuelto': 'Resuelto',
      'et-mant-fin': 'Mantenimiento terminado',
      'et-auto': 'Detectado automáticamente',
      desde: 'Desde el {f}',
      duro: 'Duró {d}',
      'ver-todas': 'Ver todas las actualizaciones ({n})',
      'vacio-historial': 'No hay incidentes recientes.',
      'vacio-sin-datos': 'Sin datos en vivo por ahora.',
      'sin-servicios': 'Todavía no hay servicios publicados.',
      zona: 'Horas en tu zona: {z}',
      'c-servicios': 'Servicios operativos',
      'c-incidentes': 'Incidentes en curso',
      'c-mant': 'Mantenimientos programados',
      'c-disp': 'Disponibilidad (90 días)',
      de: '{a} de {b}',
      'barras-aria': '{n}: {p}. Usa las flechas para ver cada día.',
      derechos: '© {y} SiestaOS'
    },
    en: {
      doc: 'SiestaOS status',
      soporte: 'Contact support',
      cargando: 'Checking status…',
      conectando: 'Connecting…',
      servicios: 'Services',
      'nota-servicios': 'Daily uptime',
      'mant-programados': 'Scheduled maintenance',
      'incidentes-recientes': 'Recent incidents',
      'g-operational': 'All systems operational',
      'g-degraded': 'Some services are running slower than usual',
      'g-downtime': 'Some services are experiencing an outage',
      'g-maintenance': 'Maintenance in progress',
      'g-sin-datos': 'No live data',
      'sin-datos-texto': 'We couldn’t check the status right now. See the backup page or write to us.',
      'ver-respaldo': 'Open backup page',
      reintentar: 'Try again',
      escribir: 'Email support',
      actualizado: 'Updated {t}',
      cada: 'refreshes every minute',
      'aviso-viejo': 'No live data since {h}; what you see may be out of date. Check the {a}.',
      'pagina-respaldo': 'backup page',
      'e-operational': 'Operational',
      'e-degraded': 'Degraded',
      'e-downtime': 'Outage',
      'e-maintenance': 'Maintenance',
      'e-not_monitored': 'No data',
      'e-resolved': 'Resolved',
      'l-not_monitored': 'Not monitored',
      d90: '90 days ago', d60: '60 days ago', d30: '30 days ago', hoy: 'Today',
      disponibilidad: '{p} uptime',
      'sin-disp': 'No data yet',
      'tt-ok': 'No incidents',
      'tt-sin': 'Not monitored that day',
      'tt-caido': 'Outage: {d}',
      'tt-degradado': 'Degraded performance',
      'tt-mant': 'Maintenance: {d}',
      'menos-1min': 'under 1 min',
      'et-incidente': 'Ongoing incident',
      'et-mant-curso': 'Maintenance in progress',
      'et-mant-prog': 'Scheduled maintenance',
      'et-resuelto': 'Resolved',
      'et-mant-fin': 'Maintenance completed',
      'et-auto': 'Detected automatically',
      desde: 'Since {f}',
      duro: 'Lasted {d}',
      'ver-todas': 'See all updates ({n})',
      'vacio-historial': 'No recent incidents.',
      'vacio-sin-datos': 'No live data right now.',
      'sin-servicios': 'No services published yet.',
      zona: 'Times in your time zone: {z}',
      'c-servicios': 'Services operational',
      'c-incidentes': 'Ongoing incidents',
      'c-mant': 'Scheduled maintenance',
      'c-disp': 'Uptime (90 days)',
      de: '{a} of {b}',
      'barras-aria': '{n}: {p}. Use the arrow keys to see each day.',
      derechos: '© {y} SiestaOS'
    }
  };

  const ICONOS = {
    operational: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    degraded: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5 3 19.5h18L12 4.5Z"/><path d="M12 10.5v4"/><path d="M12 17.3h.01"/></svg>',
    downtime: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 6.5v7"/><path d="M12 17.5h.01"/></svg>',
    maintenance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z"/></svg>',
    'sin-datos': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 18.5h9.5a4 4 0 0 0 1.2-7.8 6 6 0 0 0-10.9-1.4A4.6 4.6 0 0 0 7.5 18.5Z"/><path d="m4 4 16 16"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6h.01"/></svg>',
    luna: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };

  const ORDEN = { operational: 0, resolved: 0, not_monitored: 0, maintenance: 1, degraded: 2, downtime: 3 };
  const peor = (a, b) => ((ORDEN[b] || 0) > (ORDEN[a] || 0) ? b : a);

  const estado = { datos: null, ultimoExito: 0, fallo: false, intentado: false, enCurso: false, ultimoIntento: 0 };
  let idioma = idiomaInicial();
  const $ = (id) => document.getElementById(id);
  const barrasDatos = new WeakMap();

  // ---------- utilidades ----------
  function idiomaInicial() {
    const q = new URLSearchParams(location.search);
    const p = (q.get('lang') || q.get('idioma') || '').toLowerCase();
    if (p === 'es' || p === 'en') return p;
    try {
      const g = localStorage.getItem('siestaos-estado-idioma');
      if (g === 'es' || g === 'en') return g;
    } catch (e) { /* sin almacenamiento */ }
    const lista = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (const l of lista) {
      const b = String(l).slice(0, 2).toLowerCase();
      if (b === 'es' || b === 'en') return b;
    }
    return 'en';
  }
  function t(clave, vars) {
    let s = (T[idioma] && T[idioma][clave]) || T.es[clave] || clave;
    if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function loc() {
    const n = navigator.language || '';
    return n.toLowerCase().startsWith(idioma) ? n : (idioma === 'es' ? 'es' : 'en-US');
  }
  function fechaHora(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
  }
  function soloHora(ms) {
    return new Intl.DateTimeFormat(loc(), { hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
  }
  function mismoDia(a, b) {
    const f = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
    return f.format(new Date(a)) === f.format(new Date(b));
  }
  function ventana(ini, fin) {
    if (!fin) return fechaHora(ini);
    if (mismoDia(ini, fin)) return fechaHora(ini) + ' – ' + soloHora(Date.parse(fin));
    return fechaHora(ini) + ' – ' + fechaHora(fin);
  }
  function diaUTC(dia) {
    const d = new Date(dia + 'T12:00:00Z');
    if (isNaN(d)) return dia;
    return new Intl.DateTimeFormat(loc(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
  }
  function duracion(seg) {
    seg = Math.max(0, Math.round(Number(seg) || 0));
    if (seg < 60) return t('menos-1min');
    const m = Math.round(seg / 60);
    if (m < 60) return m + ' min';
    const h = Math.floor(m / 60), r = m % 60;
    if (h < 48) return r ? h + ' h ' + r + ' min' : h + ' h';
    const d = Math.floor(h / 24), hr = h % 24;
    return hr ? d + ' d ' + hr + ' h' : d + ' d';
  }
  function porcentaje(v) {
    if (typeof v !== 'number' || !isFinite(v)) return null;
    const bajo = Math.floor(Math.min(1, Math.max(0, v)) * 1e5) / 1e5; // nunca redondear hacia 100 %
    return new Intl.NumberFormat(loc(), { style: 'percent', maximumFractionDigits: 3 }).format(bajo);
  }
  function hace(ms) {
    const s = Math.round((Date.now() - ms) / 1000);
    const rtf = new Intl.RelativeTimeFormat(loc(), { numeric: 'auto' });
    if (s < 5) return rtf.format(0, 'second');
    if (s < 60) return rtf.format(-s, 'second');
    if (s < 3600) return rtf.format(-Math.round(s / 60), 'minute');
    return rtf.format(-Math.round(s / 3600), 'hour');
  }
  // Convención bilingüe: títulos «Español · English»; mensajes con una línea «---» entre español e inglés.
  function tituloIdioma(s) {
    const p = String(s || '').split(/\s+·\s+/);
    return p.length === 2 ? (idioma === 'en' ? p[1] : p[0]).trim() : String(s || '');
  }
  function mensajeIdioma(s) {
    const p = String(s || '').split(/\r?\n\s*-{3,}\s*\r?\n/);
    return p.length === 2 ? (idioma === 'en' ? p[1] : p[0]).trim() : String(s || '');
  }
  function partirNombre(nombre) {
    let s = String(nombre || '').trim(), dominio = '';
    const m = s.match(/\s*\(([^()]+)\)\s*$/);
    if (m) { dominio = m[1].trim(); s = s.slice(0, m.index).trim(); }
    const partes = s.split(/\s+·\s+/);
    return { es: partes[0] || s, en: partes[1] || partes[0] || s, dominio };
  }

  // ---------- datos ----------
  function interpretar(json) {
    if (!json || !json.data || !json.data.attributes) throw new Error('formato');
    const tipos = {};
    for (const x of (json.included || [])) {
      if (!x || !x.type) continue;
      (tipos[x.type] = tipos[x.type] || {})[String(x.id)] = x;
    }
    const lista = (tipo) => Object.values(tipos[tipo] || {});
    const secciones = lista('status_page_section')
      .map((s) => ({ id: String(s.id), nombre: (s.attributes || {}).name || '', pos: (s.attributes || {}).position || 0 }))
      .sort((a, b) => a.pos - b.pos);
    const posSeccion = {};
    secciones.forEach((s, i) => { posSeccion[s.id] = i; });
    const recursos = lista('status_page_resource').map((r) => {
      const a = r.attributes || {};
      return {
        id: String(r.id),
        seccion: a.status_page_section_id != null ? String(a.status_page_section_id) : '',
        pos: a.position || 0,
        nombre: partirNombre(a.public_name),
        explicacion: a.explanation || '',
        status: a.status || 'not_monitored',
        disponibilidad: a.availability,
        historial: Array.isArray(a.status_history) ? a.status_history : []
      };
    }).sort((a, b) => ((posSeccion[a.seccion] || 0) - (posSeccion[b.seccion] || 0)) || (a.pos - b.pos));
    const actualizaciones = lista('status_update');
    const reportes = lista('status_report').map((r) => {
      const a = r.attributes || {};
      const ids = ((((r.relationships || {}).status_updates || {}).data) || []).map((x) => String(x.id));
      let upd = ids.map((id) => (tipos.status_update || {})[id]).filter(Boolean);
      if (!upd.length) upd = actualizaciones.filter((u) => String((u.attributes || {}).status_report_id) === String(r.id));
      return {
        id: String(r.id),
        titulo: a.title || '',
        tipo: a.report_type || 'manual',
        inicio: a.starts_at || null,
        fin: a.ends_at || null,
        estado: a.aggregate_state || '',
        afectados: Array.isArray(a.affected_resources) ? a.affected_resources : [],
        actualizaciones: upd.map((u) => {
          const ua = u.attributes || {};
          return { mensaje: ua.message || '', fecha: ua.published_at || ua.created_at || null, afectados: Array.isArray(ua.affected_resources) ? ua.affected_resources : [] };
        }).sort((x, y) => (Date.parse(y.fecha) || 0) - (Date.parse(x.fecha) || 0))
      };
    });
    return { general: json.data.attributes.aggregate_state || 'operational', secciones, recursos, reportes };
  }

  function clasificar(r, ahora) {
    const ini = Date.parse(r.inicio), fin = Date.parse(r.fin);
    if (r.tipo === 'maintenance') {
      if (!isNaN(fin) && fin <= ahora) return 'pasado';
      if (r.estado === 'resolved') return 'pasado';
      if (!isNaN(ini) && ini > ahora) return 'programado';
      return 'en-curso';
    }
    if (r.estado === 'resolved' || (!isNaN(fin) && fin <= ahora)) return 'pasado';
    return 'en-curso';
  }

  async function traer() {
    const ctrl = new AbortController();
    const reloj = setTimeout(() => ctrl.abort(), TIEMPO_MAX_MS);
    try {
      const res = await fetch(FUENTE, { cache: 'no-store', credentials: 'omit', signal: ctrl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return interpretar(JSON.parse(await res.text()));
    } finally {
      clearTimeout(reloj);
    }
  }

  async function actualizar() {
    if (estado.enCurso) return;
    estado.enCurso = true;
    estado.ultimoIntento = Date.now();
    try {
      estado.datos = await traer();
      estado.ultimoExito = Date.now();
      estado.fallo = false;
    } catch (e) {
      estado.fallo = true;
    } finally {
      estado.enCurso = false;
      estado.intentado = true;
      pintar();
    }
  }

  // ---------- pintar ----------
  function pintarTextosFijos() {
    document.documentElement.lang = idioma;
    document.title = t('doc');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const v = t(el.getAttribute('data-i18n-title'));
      el.setAttribute('title', v); el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('.idiomas button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.idioma === idioma)));
    const sitio = 'https://siestaos.ai/' + idioma;
    $('enlace-logo').href = sitio;
    $('enlace-sitio').href = sitio;
    $('derechos').textContent = t('derechos', { y: new Date().getFullYear() });
    let zona = '';
    try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* nada */ }
    $('nota-zona').textContent = zona ? t('zona', { z: zona.replace(/_/g, ' ') }) : '';
    $('leyenda').innerHTML = ['operational', 'degraded', 'downtime', 'maintenance', 'not_monitored']
      .map((s) => '<span><i class="' + s + '"></i>' + esc(s === 'not_monitored' ? t('l-not_monitored') : t('e-' + s)) + '</span>').join('');
  }

  function nombreServicio(n) { return idioma === 'en' ? n.en : n.es; }

  function filaServicio(r, modo) {
    const estadoFila = modo === 'datos' ? r.status : (modo === 'sin-datos' ? 'not_monitored' : 'cargando');
    const nombre = modo === 'cargando' ? '<span class="esqueleto-texto" aria-hidden="true"></span>' : '<span class="nombre">' + esc(nombreServicio(r.nombre)) + '</span>';
    const dominio = r.nombre.dominio ? '<span class="dominio">' + esc(r.nombre.dominio) + '</span>' : '';
    const pill = modo === 'cargando' ? '' : '<span class="pill" data-estado="' + esc(estadoFila) + '"><i></i>' + esc(t('e-' + estadoFila)) + '</span>';
    let barras = '', pie = '';
    if (modo !== 'datos' || r.historial.length) {
      const hist = modo === 'datos' ? r.historial.slice(-DIAS) : [];
      const relleno = DIAS - hist.length;
      let celdas = '';
      for (let i = 0; i < DIAS; i++) {
        const d = i >= relleno ? hist[i - relleno] : null;
        const st = d && d.status ? String(d.status).replace(/[^a-z_]/g, '') : 'not_monitored';
        celdas += '<i class="' + st + '"></i>';
      }
      const p = modo === 'datos' ? porcentaje(r.disponibilidad) : null;
      const vigilado = modo === 'datos' && hist.some((d) => d && d.status && d.status !== 'not_monitored');
      const textoDisp = p && vigilado ? t('disponibilidad', { p }) : t('sin-disp');
      const aria = modo === 'datos' ? ' tabindex="0" role="img" aria-label="' + esc(t('barras-aria', { n: nombreServicio(r.nombre), p: textoDisp })) + '"' : ' aria-hidden="true"';
      barras = '<div class="barras' + (modo === 'cargando' ? ' esqueleto' : '') + '" data-recurso="' + esc(r.id || '') + '"' + aria + '>' + celdas + '</div>';
      pie = '<div class="barras-pie" aria-hidden="true"><span class="d90">' + esc(t('d90')) + '</span><span class="d60">' + esc(t('d60')) + '</span><span class="d30">' + esc(t('d30')) + '</span><span class="linea"></span>' +
        (modo === 'cargando' ? '' : '<span class="uptime">' + esc(textoDisp) + '</span><span class="linea"></span>') + '<span>' + esc(t('hoy')) + '</span></div>';
    }
    const expl = modo === 'datos' && r.explicacion ? '<p class="explicacion">' + esc(tituloIdioma(r.explicacion)) + '</p>' : '';
    return '<div class="servicio" data-estado="' + esc(estadoFila) + '"><div class="servicio-cab" data-estado="' + esc(estadoFila) + '"><div class="servicio-nombre">' + nombre + dominio + '</div>' + pill + '</div>' + expl + barras + pie + '</div>';
  }

  function pintarServicios(modo) {
    const caja = $('servicios');
    if (modo !== 'datos') {
      caja.innerHTML = CONOCIDOS.map((n) => filaServicio({ nombre: n, historial: [] }, modo)).join('');
      return;
    }
    const d = estado.datos;
    if (!d.recursos.length) {
      caja.innerHTML = '<div class="vacio neutro">' + ICONOS.info + '<span>' + esc(t('sin-servicios')) + '</span></div>';
      return;
    }
    const varias = d.secciones.length > 1;
    let html = '';
    if (varias) {
      for (const s of d.secciones) {
        const rs = d.recursos.filter((r) => r.seccion === s.id);
        if (!rs.length) continue;
        html += '<div class="subseccion">' + esc(s.nombre) + '</div>' + rs.map((r) => filaServicio(r, 'datos')).join('');
      }
      const sueltos = d.recursos.filter((r) => !d.secciones.some((s) => s.id === r.seccion));
      html += sueltos.map((r) => filaServicio(r, 'datos')).join('');
    } else {
      html = d.recursos.map((r) => filaServicio(r, 'datos')).join('');
    }
    caja.innerHTML = html;
    caja.querySelectorAll('.barras[data-recurso]').forEach((el) => {
      const r = d.recursos.find((x) => x.id === el.dataset.recurso);
      if (!r) return;
      const hist = r.historial.slice(-DIAS);
      const relleno = new Array(DIAS - hist.length).fill(null);
      barrasDatos.set(el, relleno.concat(hist));
    });
  }

  function chipsAfectados(lista, recursosPorId, tipo) {
    const vistos = new Set();
    const chips = [];
    for (const a of lista) {
      const id = String(a.status_page_resource_id);
      if (vistos.has(id)) continue;
      vistos.add(id);
      const r = recursosPorId[id];
      if (!r) continue;
      const st = tipo === 'maintenance' ? 'maintenance' : (a.status || '');
      chips.push('<span class="chip" data-estado="' + esc(st) + '"><i></i>' + esc(nombreServicio(r.nombre)) + '</span>');
    }
    return chips.length ? '<div class="chips">' + chips.join('') + '</div>' : '';
  }

  function estadoActualizacion(u, tipo) {
    if (tipo === 'maintenance') return 'maintenance';
    if (!u.afectados.length) return '';
    let s = 'resolved';
    for (const a of u.afectados) s = peor(s, a.status);
    return s;
  }

  function lineaTiempo(upds, tipo) {
    return '<ol class="linea-tiempo">' + upds.map((u) =>
      '<li data-estado="' + esc(estadoActualizacion(u, tipo)) + '"><span class="hora">' + esc(fechaHora(u.fecha)) + '</span>' + (u.mensaje ? '<p>' + esc(mensajeIdioma(u.mensaje)) + '</p>' : '') + '</li>'
    ).join('') + '</ol>';
  }

  function tarjetaReporte(r, clase, recursosPorId) {
    const esMant = r.tipo === 'maintenance';
    let estadoR, etiqueta, meta;
    const afectados = r.afectados.length ? r.afectados : ((r.actualizaciones[0] || {}).afectados || []);
    if (clase === 'en-curso') {
      estadoR = esMant ? 'maintenance' : (ORDEN[r.estado] ? r.estado : afectados.reduce((s, a) => peor(s, a.status), 'degraded'));
      etiqueta = esMant ? t('et-mant-curso') : t('et-incidente');
      meta = esMant ? ventana(r.inicio, r.fin) : t('desde', { f: fechaHora(r.inicio || (r.actualizaciones[r.actualizaciones.length - 1] || {}).fecha) });
    } else if (clase === 'programado') {
      estadoR = 'maintenance';
      etiqueta = t('et-mant-prog');
      meta = ventana(r.inicio, r.fin);
    } else {
      estadoR = esMant ? 'maintenance' : 'resolved';
      etiqueta = esMant ? t('et-mant-fin') : t('et-resuelto');
      const ini = Date.parse(r.inicio), fin = Date.parse(r.fin || (r.actualizaciones[0] || {}).fecha);
      meta = esMant ? ventana(r.inicio, r.fin) : fechaHora(r.inicio) + (!isNaN(ini) && !isNaN(fin) && fin > ini ? ' · ' + t('duro', { d: duracion((fin - ini) / 1000) }) : '');
    }
    if (r.tipo === 'automatic') meta += ' · ' + t('et-auto');
    const titulo = tituloIdioma(r.titulo) || etiqueta;
    let cuerpo = '';
    if (r.actualizaciones.length) {
      if (clase === 'pasado' && r.actualizaciones.length > 1) {
        const ult = r.actualizaciones[0];
        cuerpo = (ult.mensaje ? '<p class="mensaje">' + esc(mensajeIdioma(ult.mensaje)) + '</p>' : '') +
          '<details><summary>' + esc(t('ver-todas', { n: r.actualizaciones.length })) + '</summary>' + lineaTiempo(r.actualizaciones, r.tipo) + '</details>';
      } else {
        cuerpo = lineaTiempo(r.actualizaciones, r.tipo);
      }
    }
    return '<article class="reporte" data-id="' + esc(r.id) + '" data-estado="' + esc(estadoR) + '"><div class="reporte-in"><div class="reporte-info"><div class="reporte-cab"><div><span class="etiqueta">' + esc(etiqueta) + '</span><h3>' + esc(titulo) + '</h3></div></div>' +
      '<p class="meta">' + esc(meta) + '</p>' + chipsAfectados(afectados, recursosPorId, r.tipo) + '</div>' + (cuerpo ? '<div class="reporte-cuerpo">' + cuerpo + '</div>' : '') + '</div></article>';
  }

  function pintarReportes(modo) {
    const activos = $('activos'), mant = $('mantenimientos'), hist = $('historial');
    if (modo !== 'datos') {
      activos.innerHTML = '';
      mant.innerHTML = '';
      $('bloque-mantenimientos').hidden = true;
      $('rejilla').classList.remove('lateral-largo');
      hist.innerHTML = modo === 'sin-datos'
        ? '<div class="vacio neutro">' + ICONOS['sin-datos'] + '<span>' + esc(t('vacio-sin-datos')) + '</span></div>'
        : '<div class="vacio neutro"><span class="esqueleto-texto" aria-hidden="true"></span></div>';
      return;
    }
    const d = estado.datos, ahora = Date.now();
    const porId = {};
    d.recursos.forEach((r) => { porId[r.id] = r; });
    const grupos = { 'en-curso': [], programado: [], pasado: [] };
    for (const r of d.reportes) grupos[clasificar(r, ahora)].push(r);
    const porInicio = (a, b) => (Date.parse(b.inicio) || 0) - (Date.parse(a.inicio) || 0);
    grupos['en-curso'].sort((a, b) => (a.tipo === 'maintenance') - (b.tipo === 'maintenance') || porInicio(a, b));
    grupos.programado.sort((a, b) => (Date.parse(a.inicio) || 0) - (Date.parse(b.inicio) || 0));
    grupos.pasado.sort(porInicio);
    activos.innerHTML = grupos['en-curso'].map((r) => tarjetaReporte(r, 'en-curso', porId)).join('');
    mant.innerHTML = grupos.programado.map((r) => tarjetaReporte(r, 'programado', porId)).join('');
    $('bloque-mantenimientos').hidden = !grupos.programado.length;
    $('rejilla').classList.toggle('lateral-largo', grupos.programado.length + Math.min(10, grupos.pasado.length) >= 4);
    hist.innerHTML = grupos.pasado.length
      ? grupos.pasado.slice(0, 10).map((r) => tarjetaReporte(r, 'pasado', porId)).join('')
      : '<div class="vacio">' + ICONOS.luna + '<span>' + esc(t('vacio-historial')) + '</span></div>';
    return grupos;
  }

  function pintarResumen(modo, grupos) {
    const caja = $('resumen'), icono = $('icono-estado'), h1 = $('titulo-estado'), det = $('detalle-estado'), acc = $('acciones-resumen');
    if (modo === 'cargando') return;
    if (modo === 'sin-datos') {
      caja.dataset.estado = 'sin-datos';
      icono.innerHTML = ICONOS['sin-datos'];
      h1.textContent = t('g-sin-datos');
      det.textContent = t('sin-datos-texto');
      acc.hidden = false;
      acc.innerHTML = '<a class="btn btn-p" href="' + RESPALDO + '" rel="noopener noreferrer">' + esc(t('ver-respaldo')) + '</a>' +
        '<button class="btn btn-s" type="button" id="btn-reintentar">' + esc(t('reintentar')) + '</button>' +
        '<a class="btn btn-s" href="mailto:' + SOPORTE + '">' + esc(t('escribir')) + '</a>';
      $('btn-reintentar').addEventListener('click', () => { $('btn-reintentar').disabled = true; actualizar(); });
      return;
    }
    const d = estado.datos;
    let g = ORDEN[d.general] != null ? d.general : 'operational';
    if (g === 'resolved' || g === 'not_monitored') g = 'operational';
    d.recursos.forEach((r) => { g = peor(g, r.status === 'not_monitored' ? 'operational' : r.status); });
    (grupos ? grupos['en-curso'] : []).forEach((r) => { g = peor(g, r.tipo === 'maintenance' ? 'maintenance' : (ORDEN[r.estado] ? r.estado : 'degraded')); });
    caja.dataset.estado = g;
    icono.innerHTML = ICONOS[g] || ICONOS.operational;
    h1.textContent = t('g-' + g);
    acc.hidden = true;
    acc.innerHTML = '';
    pintarHora();
  }

  let cifrasHtml = null;
  function pintarCifras(modo, grupos) {
    const caja = $('cifras');
    let items;
    if (modo === 'sin-datos') {
      items = null;
    } else if (modo === 'cargando') {
      items = ['c-servicios', 'c-incidentes', 'c-mant', 'c-disp'].map((k) => ({ k, v: null, e: '' }));
    } else {
      const d = estado.datos;
      const total = d.recursos.length;
      const ok = d.recursos.filter((r) => r.status === 'operational').length;
      let peorS = 'operational';
      d.recursos.forEach((r) => { if (r.status !== 'not_monitored') peorS = peor(peorS, r.status); });
      const enCurso = grupos ? grupos['en-curso'] : [];
      const inc = enCurso.filter((r) => r.tipo !== 'maintenance');
      let peorI = 'degraded';
      inc.forEach((r) => { peorI = peor(peorI, ORDEN[r.estado] ? r.estado : 'degraded'); });
      const mant = (grupos ? grupos.programado.length : 0) + enCurso.filter((r) => r.tipo === 'maintenance').length;
      const vigilados = d.recursos.filter((r) => typeof r.disponibilidad === 'number' && isFinite(r.disponibilidad) &&
        r.historial.some((x) => x && x.status && x.status !== 'not_monitored'));
      const prom = vigilados.length ? vigilados.reduce((s, r) => s + r.disponibilidad, 0) / vigilados.length : null;
      items = [
        { k: 'c-servicios', v: total ? t('de', { a: ok, b: total }) : '—', e: !total ? '' : (ok === total ? 'operational' : (peorS === 'operational' ? '' : peorS)) },
        { k: 'c-incidentes', v: String(inc.length), e: inc.length ? peorI : '' },
        { k: 'c-mant', v: String(mant), e: mant ? 'maintenance' : '' },
        { k: 'c-disp', v: prom == null ? '—' : porcentaje(prom), e: '' }
      ];
    }
    const html = items ? items.map((x) => '<div class="cifra"' + (x.e ? ' data-estado="' + esc(x.e) + '"' : '') + '><dt>' + esc(t(x.k)) + '</dt><dd>' +
      (x.v == null ? '<span class="esqueleto-texto" aria-hidden="true"></span>' : esc(x.v)) + '</dd></div>').join('') : '';
    caja.hidden = !items;
    if (html !== cifrasHtml) { caja.innerHTML = html; cifrasHtml = html; }
  }

  function pintarHora() {
    if (!estado.datos) return;
    const det = $('detalle-estado');
    det.innerHTML = '<span class="vivo' + (estado.fallo ? ' apagado' : '') + '">' + esc(t('actualizado', { t: hace(estado.ultimoExito) })) + '</span> · ' + esc(t('cada'));
  }

  function pintarAviso() {
    const av = $('aviso');
    if (estado.fallo && estado.datos) {
      const enlace = '<a href="' + RESPALDO + '" rel="noopener noreferrer">' + esc(t('pagina-respaldo')) + '</a>';
      av.innerHTML = ICONOS.info + '<span>' + esc(t('aviso-viejo', { h: soloHora(estado.ultimoExito), a: '\u0000' })).replace('\u0000', enlace) + '</span>';
      av.hidden = false;
    } else {
      av.hidden = true;
      av.innerHTML = '';
    }
  }

  function pintar() {
    ocultarTooltip();
    const abiertos = new Set(Array.from(document.querySelectorAll('.reporte details[open]')).map((d) => d.closest('.reporte').dataset.id));
    pintarTextosFijos();
    const modo = estado.datos ? 'datos' : (estado.intentado ? 'sin-datos' : 'cargando');
    pintarServicios(modo);
    const grupos = pintarReportes(modo);
    pintarResumen(modo, grupos);
    pintarCifras(modo, grupos);
    pintarAviso();
    document.querySelectorAll('.reporte[data-id]').forEach((a) => {
      const det = a.querySelector('details');
      if (det && abiertos.has(a.dataset.id)) det.open = true;
    });
  }

  // ---------- tooltip de las barras ----------
  const tip = () => $('tooltip');
  let barraActiva = null;

  function visibles(cont) {
    return Array.from(cont.children).filter((el) => el.offsetWidth > 0);
  }
  function mostrarDia(cont, celda) {
    const datos = barrasDatos.get(cont);
    if (!datos || !celda) return;
    const i = Array.prototype.indexOf.call(cont.children, celda);
    const d = datos[i];
    if (barraActiva) barraActiva.classList.remove('activa');
    barraActiva = celda;
    celda.classList.add('activa');
    const st = d && d.status ? d.status : 'not_monitored';
    let linea;
    if (!d || st === 'not_monitored') linea = t('tt-sin');
    else {
      const partes = [];
      if (d.downtime_duration > 0 || st === 'downtime') partes.push(t('tt-caido', { d: duracion(d.downtime_duration) }));
      if (st === 'degraded') partes.push(t('tt-degradado'));
      if (d.maintenance_duration > 0 || st === 'maintenance') partes.push(t('tt-mant', { d: duracion(d.maintenance_duration) }));
      linea = partes.length ? partes.join(' · ') : t('tt-ok');
    }
    const fecha = d && d.day ? diaUTC(d.day) : '';
    const el = tip();
    el.dataset.estado = st;
    el.innerHTML = (fecha ? '<span class="t-fecha">' + esc(fecha) + '</span>' : '') + '<span class="t-estado"><i></i>' + esc(linea) + '</span>';
    el.hidden = false;
    const r = celda.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    let y = r.top - h - 10;
    if (y < 8) y = r.bottom + 10;
    el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  function ocultarTooltip() {
    const el = tip();
    if (el) el.hidden = true;
    if (barraActiva) barraActiva.classList.remove('activa');
    barraActiva = null;
  }
  function celdaEnX(cont, x) {
    let mejor = null, dist = Infinity;
    for (const c of visibles(cont)) {
      const r = c.getBoundingClientRect();
      const dd = Math.abs(r.left + r.width / 2 - x);
      if (dd < dist) { dist = dd; mejor = c; }
    }
    return mejor;
  }
  function conectarTooltip() {
    const caja = $('servicios');
    caja.addEventListener('pointermove', (e) => {
      const cont = e.target.closest && e.target.closest('.barras[data-recurso]');
      if (!cont || !barrasDatos.has(cont)) return;
      mostrarDia(cont, celdaEnX(cont, e.clientX));
    });
    caja.addEventListener('pointerdown', (e) => {
      const cont = e.target.closest && e.target.closest('.barras[data-recurso]');
      if (!cont || !barrasDatos.has(cont)) return;
      mostrarDia(cont, celdaEnX(cont, e.clientX));
    });
    caja.addEventListener('pointerout', (e) => {
      const cont = e.target.closest && e.target.closest('.barras[data-recurso]');
      if (cont && e.pointerType === 'mouse' && !cont.contains(e.relatedTarget)) ocultarTooltip();
    });
    document.addEventListener('pointerdown', (e) => {
      if (!(e.target.closest && e.target.closest('.barras[data-recurso]'))) ocultarTooltip();
    });
    caja.addEventListener('focusin', (e) => {
      const cont = e.target.closest && e.target.closest('.barras[data-recurso]');
      if (cont && barrasDatos.has(cont)) { const v = visibles(cont); mostrarDia(cont, v[v.length - 1]); }
    });
    caja.addEventListener('focusout', ocultarTooltip);
    caja.addEventListener('keydown', (e) => {
      const cont = e.target.closest && e.target.closest('.barras[data-recurso]');
      if (!cont || !barrasDatos.has(cont)) return;
      const v = visibles(cont);
      let i = v.indexOf(barraActiva);
      if (e.key === 'ArrowLeft') i = Math.max(0, (i < 0 ? v.length : i) - 1);
      else if (e.key === 'ArrowRight') i = Math.min(v.length - 1, i + 1);
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = v.length - 1;
      else if (e.key === 'Escape') { ocultarTooltip(); return; }
      else return;
      e.preventDefault();
      mostrarDia(cont, v[i]);
    });
    window.addEventListener('scroll', ocultarTooltip, { passive: true });
    window.addEventListener('resize', ocultarTooltip);
  }

  // ---------- arranque ----------
  function arrancar() {
    document.querySelectorAll('.idiomas button').forEach((b) => b.addEventListener('click', () => {
      idioma = b.dataset.idioma === 'en' ? 'en' : 'es';
      try { localStorage.setItem('siestaos-estado-idioma', idioma); } catch (e) { /* nada */ }
      pintar();
    }));
    conectarTooltip();
    pintar();
    actualizar();
    setInterval(() => {
      if (!document.hidden && Date.now() - estado.ultimoIntento >= CADA_MS - 500) actualizar();
    }, 5000);
    setInterval(pintarHora, 5000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() - estado.ultimoIntento >= CADA_MS) actualizar();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
