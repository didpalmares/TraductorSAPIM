/* ===== Pantalla de Palmar del Oriente (OTE) y Sanitex (STX) =====
   El motor está en cias.js. Aquí: selector de compañía, colores, carga de archivos y descargas. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmtN = (n, d = 0) => Number(n || 0).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
  const LOGOS = { OTE: 'data:image/webp;base64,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', STX: 'data:image/webp;base64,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' };
  const NOM_LAB = { aplicadores: 'Aplicadores', cosecha: 'Cosecha', sanidad: 'Sanidad' };
  const EVENTO = { aplicadores: 'ET_PALMAS_RECORRIDAS · palmas recorridas', cosecha: 'ET_RACIMOS · racimos', sanidad: 'ET_HECTARIAS · HA, palmas y plántulas' };
  const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  let CIA = 'TCO', LAB = null, logoTCO = null, tagTCO = '';
  const EST = {}; // por compañía|labor: { labor, asistencia, otros, cuotas, nombres }
  const st = () => (EST[CIA + '|' + LAB] = EST[CIA + '|' + LAB] || {});

  /* ---------- Selector de compañía ---------- */
  function permitidas() { const p = window.CIAS_PERMITIDAS; return Array.isArray(p) && p.length ? p : ['TCO', 'OTE', 'STX']; }
  function pintarSelector() {
    const p = permitidas();
    $('ciaSel').innerHTML = p.map(c => `<button type="button" data-c="${c}" aria-pressed="${c === CIA}" title="${esc(CIAS[c].nombre)}">${c}<small>${CIAS[c].cod}</small></button>`).join('');
    $('ciaSel').hidden = p.length < 2;
    if (!p.includes(CIA)) elegir(p[0]);
  }
  function elegir(c) {
    if (!CIAS[c] || !permitidas().includes(c)) return;
    if (CIA === 'TCO' && c !== 'TCO') tagTCO = $('tag').textContent;
    CIA = c; document.body.dataset.cia = c;
    if (c === 'TCO' && tagTCO) $('tag').textContent = tagTCO;
    try { localStorage.setItem('traductor-cia', c); } catch (e) {}
    const img = document.querySelector('.topbar .in > img');
    if (img) { if (!logoTCO) logoTCO = img.src; img.src = c === 'TCO' ? logoTCO : LOGOS[c]; img.alt = CIAS[c].nombre; }
    const sello = document.querySelector('.topbar .sello > span'); if (sello) sello.textContent = `IM · Incentive Management · ${CIAS[c].bu}`;
    const pie = document.querySelector('footer.pie > div'); if (pie) pie.firstChild.textContent = pie.firstChild.textContent.replace(/^[^·]+·/, CIAS[c].nombre + ' ·');
    document.title = `TRADUCTOR DE LABORES DE CAMPO A SAP IM · ${CIAS[c].nombre}`;
    [...$('ciaSel').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
    if (c !== 'TCO') { if (!LAB || !CIAS[c].labores.includes(LAB)) LAB = CIAS[c].labores[0]; pintar(); }
    window.dispatchEvent(new CustomEvent('cia-cambio', { detail: c }));
  }
  window.TraductorCia = { elegir, actual: () => CIA, pintarSelector };
  window.addEventListener('cias-permitidas', pintarSelector);

  /* ---------- Lectura de archivos ---------- */
  async function leer(file) {
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false });
    return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: null, blankrows: false });
  }
  const p2 = n => String(n).padStart(2, '0');
  const stamp = () => { const d = new Date(); return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`; };
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`; };
  function bajar(nombre, data) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function xlsx(nombreHoja, aoa, notas) {
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), nombreHoja);
    if (notas) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(notas), 'INSTRUCCIONES');
    return new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })]);
  }

  /* ---------- Plantillas (solo códigos; las descripciones las pone el traductor) ---------- */
  const PLANT = {
    aplicadores: [['Fecha', 'Cedula', 'Nombre', 'Sigla Tipo Palma', 'Lote', 'Programa', 'Inflorescencias 1ra Aplicación', 'Palmas recorridas', 'HA', 'Hora Inicio', 'Hora Fin', 'Tiempo improductivo', 'Asistencias efectivas']],
    cosecha: [['Fecha', 'Cédula', 'Nombre Completo', 'Zona', 'Cod. Sub Labor', 'Lote', 'Programa', 'Temporada (A-ALTA / B-BAJA / M-MEDIA)', 'Cod. Tipo Palma', 'Racimos', 'Asistencias Efectivas (Decimal no mayor a 1)']],
    sanidad: [['Fecha', 'Cedula', 'Nombre', 'Código Tipo Palma', 'Código Grupo', 'Código Sub Labor', 'Lote', 'Programa', 'Cantidad', 'Unidad', 'Asistencias Efectivas (Decimal no mayor a 1)']],
    asistencia: [['Fecha', 'Cédula', 'Nombre', 'Cod. Criterio', 'Observación']],
    otros: [['Fecha', 'Cédula', 'Nombre', 'Valor', 'Concepto', 'Cod. Tipo']],
    cuotas: [['Fecha', 'Cédula', 'Nombre', 'Cod. Tipo Quota', 'Valor']],
    maestro: [['ZONA', 'PROGRAMA', 'LOTE', 'GN6']],
  };
  function notas(tipo) {
    const n = [['Columna', 'Qué va'], ['Fecha', 'dd/mm/aaaa'], ['Cédula', 'Sin puntos']];
    if (tipo === 'asistencia') n.push(['Cod. Criterio', Object.entries(Cias.CAT.criterio).map(([k, v]) => `${k}=${v}`).join(', ')]);
    if (tipo === 'otros') n.push(['Fecha', 'Opcional: si va vacía se usa el último día de la quincena'], ['Cod. Tipo', 'DPN si va vacío']);
    if (tipo === 'cuotas') n.push(['Cod. Tipo Quota', Object.keys(Cias.CAT.cuota).join(', ')], ['Valor', 'Porcentaje en decimal (1 = 100%) o pesos']);
    if (tipo === 'sanidad') n.push(['Código Sub Labor', Object.entries(Cias.CAT.sanSub).map(([k, v]) => `${k}=${v[0]}`).join(', ')], ['Grupo y Unidad', 'Opcionales: salen de la sub labor']);
    if (tipo === 'cosecha') n.push(['Cod. Sub Labor', Object.entries(Cias.CAT.cosSub).map(([k, v]) => `${k}=${v}`).join(', ')], ['GN6', 'Sale del maestro ZONA + PROGRAMA + LOTE']);
    if (tipo === 'aplicadores') n.push(['Sigla Tipo Palma', 'A=OxG Palma Adulta, J=OxG Palma Joven, G=Guineensis'], ['Horas', 'Formato hora de Excel']);
    if (tipo === 'maestro') n.push(['GN6', 'Valor por zona, programa y lote para la Cosecha de OTE']);
    return n;
  }

  /* ---------- Maestro GN6 (se guarda en este navegador) ---------- */
  function maestro() {
    if (EST.maestroGN6) return EST.maestroGN6;
    try { const g = JSON.parse(localStorage.getItem('traductor-maestro-gn6-OTE-v2') || 'null'); if (g) { EST.maestroGN6 = new Map(g.datos); EST.maestroNombre = g.nombre; } } catch (e) {}
    return EST.maestroGN6 || null;
  }

  /* ---------- Procesar ---------- */
  function finQuincena() {
    const q = periodo(); return q ? q.finSerial : null;
  }
  function periodo() {
    const [y, m] = ($('cMesX').value || '').split('-').map(Number); if (!y) return null;
    const q = Number($('cQX').dataset.q || 1);
    const ini = q === 1 ? Date.UTC(m === 1 ? y - 1 : y, m === 1 ? 11 : m - 2, 21) : Date.UTC(y, m - 1, 6);
    const fin = q === 1 ? Date.UTC(y, m - 1, 6) : Date.UTC(y, m - 1, 21);
    const s = t => Math.round((t - Date.UTC(1899, 11, 30)) / 864e5);
    const f = t => { const d = new Date(t); return `${p2(d.getUTCMonth() + 1)}/${p2(d.getUTCDate())}/${d.getUTCFullYear()}`; };
    return { ini: f(ini), fin: f(fin), finSerial: s(fin) - 1, label: `Q${q} ${MESES[m - 1]} ${y}`, q, y, m };
  }
  function fijarQuincena(fechas) {
    if (!fechas.length) return;
    const c = new Map(); for (const f of fechas) { const q = quincenaDe(f); const k = q.label; c.set(k, { ...q, n: (c.get(k)?.n || 0) + 1 }); }
    const top = [...c.values()].sort((a, b) => b.n - a.n)[0];
    $('cMesX').value = `${top.y}-${p2(top.m)}`; setQ(top.q);
    st().qDatos = top.label; st().qOtras = [...c.values()].filter(o => o.label !== top.label);
  }
  function setQ(q) { $('cQX').dataset.q = q; [...$('cQX').children].forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.q) === q)); pintarPeriodo(); }
  function pintarPeriodo() {
    const p = periodo(), s = st(); $('cPerX').textContent = p ? `${p.label}: ${p.ini} → ${p.fin}` : '—';
    const msg = [];
    if (p && s.qDatos && p.label !== s.qDatos) msg.push(`Seleccionaste ${p.label}, pero los datos son de ${s.qDatos}.`);
    if (s.qOtras && s.qOtras.length) msg.push('Hay registros de otra quincena: ' + s.qOtras.map(o => `${o.label} (${fmtN(o.n)})`).join(', ') + '.');
    $('cQAviso').hidden = !msg.length; $('cQAviso').textContent = msg.join(' ');
  }

  const SLOTS = ['labor', 'asistencia', 'otros', 'cuotas'];
  async function cargar(tipo, file) {
    const s = st(); s.err = s.err || {};
    try {
      const aoa = await leer(file);
      if (tipo === 'maestro') {
        const m = Cias.leerMaestroGN6(aoa); EST.maestroGN6 = m; EST.maestroNombre = file.name;
        try { localStorage.setItem('traductor-maestro-gn6-OTE-v2', JSON.stringify({ nombre: file.name, datos: [...m] })); } catch (e) {}
        if (s.archivos && s.archivos.labor) await cargar('labor', s.archivos.labor);
        pintar(); return;
      }
      s.archivos = s.archivos || {}; s.archivos[tipo] = file; s.aoa = s.aoa || {}; s.aoa[tipo] = aoa;
      procesar(tipo); delete s.err[tipo];
    } catch (e) { s.err[tipo] = e.message || String(e); delete (s.res || {})[tipo]; }
    const fechas = [];
    for (const t of ['labor', 'asistencia']) for (const r of ((s.res || {})[t] || {}).recs || []) fechas.push(r.fecha);
    if (!fechas.length) for (const f of ((s.res || {}).cuotas || {}).fechas || []) fechas.push(f);
    if (!fechas.length) for (const r of ((s.res || {}).otros || {}).recs || []) fechas.push(r.fecha);
    fijarQuincena(fechas);
    if (s.aoa && s.aoa.otros && tipo !== 'otros') procesar('otros'); // la fecha por defecto depende de la quincena
    pintar();
  }
  function procesar(tipo) {
    const s = st(); s.res = s.res || {}; const aoa = s.aoa[tipo];
    if (tipo === 'labor') s.res.labor = LAB === 'aplicadores' ? Cias.oteAplicadores(CIA, aoa) : LAB === 'cosecha' ? Cias.oteCosecha(CIA, aoa, maestro()) : Cias.stxSanidad(CIA, aoa);
    if (tipo === 'asistencia') s.res.asistencia = Cias.asistencia(CIA, LAB, aoa);
    if (tipo === 'otros') s.res.otros = Cias.otros(CIA, LAB, aoa, finQuincena());
    if (tipo === 'cuotas') { s.res.cuotas = Cias.cuotas(CIA, LAB, aoa); s.cuotas = s.res.cuotas; s.editadas = new Set(); }
  }

  /* ---------- Pintar ---------- */
  const TIT = { labor: 'Labor', asistencia: 'Asistencia', otros: 'Otros destajos', cuotas: 'Cuotas (PLQU)' };
  function pintar() {
    if (CIA === 'TCO') return;
    const c = CIAS[CIA], s = st();
    $('ciaTit').textContent = `${c.nombre} · compañía ${c.cod} · ${c.bu}`;
    $('tag').textContent = `SAP IM · ${c.bu} · ${c.sigla} · ${NOM_LAB[LAB]}`;
    $('ciaLab').innerHTML = c.labores.map(l => `<button type="button" data-l="${l}" aria-pressed="${l === LAB}"><b>${NOM_LAB[l]}</b><span>${EVENTO[l]}</span></button>`).join('');
    const res = s.res || {}, err = s.err || {};
    $('ciaSlots').innerHTML = SLOTS.map(t => {
      const r = res[t], e = err[t], f = s.archivos && s.archivos[t];
      const n = t === 'cuotas' ? (r ? `${fmtN(r.personas.size)} personas · ${r.codigos.length} cuotas` : '') : (r ? `${fmtN(r.regs.length)} registros · ${fmtN(new Set(r.recs.map(x => x.cc)).size)} personas` : '');
      const ev = t === 'labor' ? EVENTO[LAB].split(' · ')[0] : t === 'asistencia' ? 'ET_ASISTENCIAS' : t === 'otros' ? 'ET_OTROS_DESTAJOS' : 'PLQU';
      return `<div class="ciaSlot${r ? ' ok' : ''}${e ? ' mal' : ''}"><b>${t === 'labor' ? NOM_LAB[LAB] : TIT[t]}</b><span class="hint">${ev}</span>
        <label class="btn sm"><input type="file" accept=".xlsx,.xls,.xlsm" data-t="${t}" hidden>${f ? 'Cambiar archivo' : 'Subir archivo'}</label>
        <button type="button" class="btn ghost sm" data-plant="${t}">⬇ Plantilla</button>
        <div class="hint">${f ? esc(f.name) : 'Sin archivo'}</div>${n ? `<div class="okt">✓ ${n}</div>` : ''}${e ? `<div class="note bad">${esc(e)}</div>` : ''}</div>`;
    }).join('') + (CIA === 'OTE' && LAB === 'cosecha' ? `<div class="ciaSlot${maestro() ? ' ok' : ''}"><b>Maestro GN6</b><span class="hint">ZONA + PROGRAMA + LOTE → GN6</span>
        <label class="btn sm"><input type="file" accept=".xlsx,.xls" data-t="maestro" hidden>${maestro() ? 'Cambiar maestro' : 'Subir maestro'}</label>
        <button type="button" class="btn ghost sm" data-plant="maestro">⬇ Plantilla</button>
        <div class="hint">${maestro() ? esc(EST.maestroNombre || '') + ' · ' + fmtN(maestro().size) + ' lotes (queda guardado en este equipo)' : 'Sin maestro: GN6 saldrá en 0'}</div></div>` : '');
    const hay = SLOTS.some(t => res[t]);
    $('ciaRes').hidden = !hay;
    if (!hay) return;
    pintarPeriodo();
    const trans = ['labor', 'asistencia', 'otros'].filter(t => res[t]), nTx = trans.reduce((a, t) => a + res[t].regs.length, 0);
    $('ciaTiles').innerHTML = [['Transacciones', fmtN(nTx)], ...trans.map(t => [TIT[t] === 'Labor' ? NOM_LAB[LAB] : TIT[t], fmtN(res[t].regs.length)]), ['Cuotas PLQU', res.cuotas ? fmtN(lineasPLQU()) : '—']]
      .map(([k, v]) => `<div class="tile"><div class="k">${esc(k)}</div><div class="v">${v}</div></div>`).join('');
    $('cBTx').disabled = !nTx; $('cITx').textContent = nTx ? `${fmtN(nTx)} transacciones en un solo TXSTA/TXTA · ${c.bu} · llaves ${Cias.prefijo(CIA)}_…` : 'Sube al menos un archivo de transacciones.';
    const obs = []; for (const t of SLOTS) for (const o of (res[t] || {}).obs || []) obs.push([TIT[t] === 'Labor' ? NOM_LAB[LAB] : TIT[t], o]);
    $('ciaObsN').textContent = obs.length ? `${fmtN(obs.length)} observaciones` : 'Sin observaciones';
    $('ciaObs').innerHTML = obs.slice(0, 400).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('');
    pintarCuotas();
  }

  /* ---------- Cuotas: tal cual el archivo, editables una a una ---------- */
  function lineasPLQU() { const q = st().cuotas; if (!q) return 0; let n = 0; for (const p of q.personas.values()) for (const c of q.codigos) if (p.v[c] != null && !isNaN(p.v[c])) n++; return n; }
  function pintarCuotas() {
    const s = st(), q = s.cuotas;
    $('ciaCuotas').hidden = !q && !(s.res && (s.res.labor || s.res.asistencia || s.res.otros));
    if ($('ciaCuotas').hidden) return;
    const cods = q ? q.codigos : (Cias.cuotasDe[LAB] || []);
    $('cCuoHead').innerHTML = `<tr><th>Cédula</th><th>Nombre</th>${cods.map(c => `<th class="num" title="${esc((Cias.CAT.cuota[c] || [c])[0])}">${esc(c)}<br><small>${Cias.unidadCuota(c, 1)}</small></th>`).join('')}</tr>`;
    const filtro = ($('cCuoQ').value || '').trim().toUpperCase();
    const lista = q ? [...q.personas.values()].filter(p => !filtro || (p.cc + ' ' + p.nombre).toUpperCase().includes(filtro)) : [];
    $('cCuoBody').innerHTML = lista.slice(0, 600).map(p => `<tr class="${s.editadas && s.editadas.has(p.cc) ? 'fila-dif' : ''}"><td class="mono">${p.cc}</td><td>${esc(p.nombre)}${p.simulada ? ' <small class="hint">· agregada</small>' : ''}</td>${cods.map(c => `<td class="num"><input class="det-in" type="number" step="0.01" data-cc="${p.cc}" data-k="${c}" value="${p.v[c] == null ? '' : p.v[c]}"></td>`).join('')}</tr>`).join('')
      || `<tr><td colspan="${cods.length + 2}" class="hint">${q ? 'Sin personas para mostrar.' : 'Sube el archivo de cuotas o genera la tabla con las personas cargadas.'}</td></tr>`;
    $('cCuoInfo').textContent = q ? `${fmtN(q.personas.size)} personas · ${fmtN(lineasPLQU())} líneas${s.editadas && s.editadas.size ? ` · ${s.editadas.size} editadas a mano` : ''}` : '';
    $('cBPlqu').disabled = !q;
  }
  // Genera la tabla con todas las personas cargadas (labor, asistencia y otros) para llenar o ajustar a mano
  function simular() {
    const s = st(); const q = s.cuotas || (s.cuotas = { personas: new Map(), codigos: [...(Cias.cuotasDe[LAB] || [])], obs: [], fechas: [] });
    s.res = s.res || {}; if (!s.res.cuotas) s.res.cuotas = q;
    let n = 0;
    for (const t of ['labor', 'asistencia', 'otros']) for (const r of ((s.res[t] || {}).recs || [])) if (!q.personas.has(r.cc)) { q.personas.set(r.cc, { cc: r.cc, nombre: r.nombre, v: {}, simulada: true }); n++; }
    s.editadas = s.editadas || new Set();
    pintar(); toast(n ? `${n} personas agregadas a la tabla de cuotas` : 'Todas las personas cargadas ya están en la tabla');
  }
  function toast(t) { const el = $('ciaToast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 3500); }

  /* ---------- Eventos ---------- */
  function iniciar() {
    $('ciaSel').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) elegir(b.dataset.c); });
    $('ciaLab').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (b) { LAB = b.dataset.l; pintar(); } });
    $('ciaSlots').addEventListener('change', e => { const i = e.target; if (i.files && i.files[0]) cargar(i.dataset.t, i.files[0]); });
    $('ciaSlots').addEventListener('click', e => {
      const b = e.target.closest('button[data-plant]'); if (!b) return;
      const t = b.dataset.plant, tipo = t === 'labor' ? LAB : t;
      const nombre = t === 'maestro' ? `${hoy()}_PLANTILLA_MAESTRO_GN6_OTE_COSECHA.xlsx` : `${hoy()}_PLANTILLA_${CIA}_${NOM_LAB[LAB].toUpperCase()}${t === 'labor' ? '' : '_' + ({ asistencia: 'ASISTENCIA', otros: 'OTROS_DESTAJOS', cuotas: 'CUOTAS' }[t])}.xlsx`;
      const filas = PLANT[tipo].map(r => [...r]);
      if (t === 'maestro' && maestro()) for (const [k, v] of maestro()) filas.push([...k.split('|'), v]);
      bajar(nombre, xlsx('DATOS', filas, notas(tipo)));
    });
    $('cQX').addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (b) { setQ(Number(b.dataset.q)); if (st().aoa && st().aoa.otros) { procesar('otros'); pintar(); } } });
    $('cMesX').addEventListener('change', () => { pintarPeriodo(); if (st().aoa && st().aoa.otros) { procesar('otros'); pintar(); } });
    $('cBTx').onclick = () => {
      const s = st(), regs = ['labor', 'asistencia', 'otros'].flatMap(t => (s.res && s.res[t] ? s.res[t].regs : []));
      const o = Cias.salida(regs), sp = stamp(), base = `${CIA}_${NOM_LAB[LAB].toUpperCase()}_${sp}.txt`;
      bajar('TXSTA_' + base, o.txsta); setTimeout(() => bajar('TXTA_' + base, o.txta), 400);
      toast(`TXSTA y TXTA: ${fmtN(o.n)} transacciones`);
    };
    $('cBPlqu').onclick = () => {
      const s = st(), p = periodo(); if (!p || !s.cuotas) return;
      if (s.qDatos && p.label !== s.qDatos && !confirm(`Los datos son de ${s.qDatos} y seleccionaste ${p.label}. ¿Descargar el PLQU en ${p.label} de todas formas?`)) return;
      const o = Cias.plquCuotas(s.cuotas.personas, s.cuotas.codigos, p.ini, p.fin);
      bajar(`PLQU_${CIA}_${NOM_LAB[LAB].toUpperCase()}_${stamp()}.txt`, o.text); toast(`PLQU: ${fmtN(o.lineas)} líneas · ${p.label}`);
    };
    $('cBSim').onclick = simular;
    $('cBAdd').onclick = () => {
      const cc = Number(($('cAddCc').value || '').replace(/\D/g, '')); if (!cc) { toast('Escribe la cédula'); return; }
      const s = st(); if (!s.cuotas) simular();
      if (!s.cuotas.personas.has(cc)) s.cuotas.personas.set(cc, { cc, nombre: ($('cAddNom').value || '').trim().toUpperCase(), v: {}, simulada: true });
      s.editadas = s.editadas || new Set(); s.editadas.add(cc); $('cAddCc').value = ''; $('cAddNom').value = ''; pintar();
    };
    $('cCuoQ').addEventListener('input', pintarCuotas);
    $('cCuoBody').addEventListener('change', e => {
      const i = e.target; if (!i.dataset || !i.dataset.k) return;
      const s = st(), p = s.cuotas.personas.get(Number(i.dataset.cc)), v = i.value === '' ? null : Number(i.value);
      if (v == null) delete p.v[i.dataset.k]; else p.v[i.dataset.k] = v;
      s.editadas = s.editadas || new Set(); s.editadas.add(p.cc); $('cCuoInfo').textContent = `${fmtN(s.cuotas.personas.size)} personas · ${fmtN(lineasPLQU())} líneas · ${s.editadas.size} editadas a mano`;
    });
    let ini = 'TCO'; try { ini = localStorage.getItem('traductor-cia') || 'TCO'; } catch (e) {}
    pintarSelector(); elegir(permitidas().includes(ini) ? ini : permitidas()[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
