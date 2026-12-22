/* ===== Compañías adicionales: Palmar del Oriente (OTE, 71) y Sanitex (STX, 70) =====
   Cada compañía tiene sus propias reglas. Este archivo solo arma los registros y los TXSTA/TXTA/PLQU;
   la pantalla está en index.html. Usa utilidades globales de index.html: serialParts, ymd, mdy, p2,
   pyFixed, general, hms12, sinTildes, quincenaDe, H_STA, H_TA. */
(function (G) {
  'use strict';
  const SUCURSAL = 2;
  const CIAS = {
    TCO: { cod: 72, sigla: 'TCO', nombre: 'Palmas de Tumaco', bu: 'TCO6' },
    OTE: { cod: 71, sigla: 'OTE', nombre: 'Palmar del Oriente S.A.S.', bu: 'OTE7', labores: ['aplicadores', 'cosecha'] },
    STX: { cod: 70, sigla: 'STX', nombre: 'Sanitex S.A.S.', bu: 'STX8', labores: ['sanidad'] },
  };
  const prefijo = cia => `${CIAS[cia].cod}_${SUCURSAL}`;

  /* ---------- Catálogos (código → descripción). Si el archivo trae la descripción, manda el archivo ---------- */
  const CAT = {
    criterio: { A: 'ASISTENCIA', I: 'INCAPACIDAD', LICMA: 'LICENCIA DE MATERNIDAD', PR: 'PERMISO REMUNERADO', PNR: 'PERMISO NO REMUNERADO', IND: 'INDUCCIÓN', V: 'VACACIONES', F: 'INASISTENCIA', CL: 'CAMBIO DE LABOR', LT: 'LICENCIA DE LUTO' },
    criterioPaga: new Set(['A', 'CL']), // valor 1 en ET_ASISTENCIAS; el resto 0
    subAsis: { aplicadores: 'ASISTAPL', cosecha: 'ASISCOS', sanidad: 'ASISTSAN' },
    tipo: { DPN: 'DESTAJOS POR NOVEDAD' },
    palmaOTE: { A: 'OxG Palma Adulta', J: 'OxG Palma Joven', G: 'Guineensis' },
    palma: { C: 'Comercial', H: 'Hibrido' },
    temporada: { A: 'ALTA', B: 'BAJA', M: 'MEDIA' },
    cosSub: { COSECHA: 'COSECHA', ASISTIO: 'ASISTIÓ', PROG: 'PROGRAMADO', EG: 'INCAP. EG', AUS: 'AUSENTE', IN: 'INCAP. AT', VAC: 'VACACIONES', PR: 'PERMISO R', PNR: 'PERMISO NR', INGRESO: 'INGRESO', LUTO: 'LUTO' },
    // Sanidad STX: sub labor → [descripción, cod grupo, unidad]
    sanSub: {
      CSA: ['Censo de Strategus aloeus', 'CE', 'Hectárea'], CE9A15: ['Censo de enfermedades 9 a 15 años', 'CE', 'Hectárea'],
      CE1A8: ['Censo de enfermedades 1 a 8 años', 'CE', 'Hectárea'], CEE1A8: ['Censo especial de enfermedades 1 a 8 años', 'CE', 'Hectárea'],
      'MPX10>8': ['Monitoreo de plagas 10x10 9 a 15 años', 'MP', 'Hectárea'], 'MPX10<8': ['Monitoreo de plagas 10x10 1 a 8 años', 'MP', 'Hectárea'],
      MV: ['Marcación de vivero', 'LF', 'Plántula'], APPPC: ['Aplicación puntual a palmas con PC', 'LF', 'Palma'], PFS9A15: ['Poda fitosanitaria 9 a 15 años', 'LF', 'Palma'],
      ASISTIO: ['ASISTIO', 'CE', ''], EG: ['INCAP. EG', 'CE', ''], LICMATER: ['LICENCIA DE MATERNIDAD', 'CE', ''], PR: ['PERMISO REMUNERADO', 'CE', ''], PNR: ['PERMISO NO REMUNERADO', 'CE', ''], IND: ['INDUCCIÓN', 'CE', ''],
    },
    grupoSan: { CE: 'Censo de enfermedades', MP: 'Monitoreo de plagas', LF: 'Labores fitosanitarias' },
    cuota: {
      Q_CALAPL: ['Q_PORCENTAJE_DE_CALIDAD_BONIFICACION_PALMAR_ORIENTE', 'PERCENT'], Q_QBON: ['Q_%_CALIDAD_BONIFICACIÓN_PALMAR_ORIENTE', 'PERCENT'],
      Q_AHCO: ['Q_ARRIENDO_HERRAMIENTA_COSECHA_ORIENTE', 'COP'], Q_DPHC: ['Q_DESCUENTO_PRESTAMO_HERRAMIENTA_COSECHA_ORIENTE', 'COP'],
      Q_BON_SALARIAL: ['Q_BONIFICACION_SALARIAL', 'COP'], Q_DESC_RAC_VERD: ['Q_DESCUENTO_RACIMOS_VERDES', 'COP'],
      Q_ENTSTX: ['Q_CUMPLIMIENTO_ENTREGA_SANITEX', 'PERCENT'], Q_VERSTX: ['Q_CUMPLIMIENTO_VERACIDAD_SANITEX', 'PERCENT'],
    },
  };
  const cuotasDe = { aplicadores: ['Q_CALAPL'], cosecha: ['Q_QBON', 'Q_AHCO', 'Q_DPHC', 'Q_BON_SALARIAL', 'Q_DESC_RAC_VERD'], sanidad: ['Q_ENTSTX', 'Q_VERSTX'] };

  /* ---------- Lectura ---------- */
  const N = s => sinTildes(s).replace(/ /g, '');
  function tabla(aoa) {
    let hi = aoa.findIndex(r => r && r.some(v => /^(CEDULA|CC)$/.test(N(v))));
    if (hi < 0) throw new Error('No encontré la fila de encabezados (debe tener una columna Cédula).');
    const h = aoa[hi].map(N);
    const col = (...ns) => { for (const n of ns) { const i = h.indexOf(N(n)); if (i >= 0) return i; } return -1; };
    const filas = aoa.slice(hi + 1).filter(r => r && r.some(v => v != null && v !== ''));
    return { col, filas, fila0: hi + 2 };
  }
  const txt = v => (v == null ? '' : String(v).trim());
  const num = v => { if (v == null || v === '') return null; if (typeof v === 'number') return v; const n = Number(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
  function fecha(v) {
    if (typeof v === 'number') return Math.floor(v);
    if (v instanceof Date) return Math.round((Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) - Date.UTC(1899, 11, 30)) / 864e5);
    const m = txt(v).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    return m ? Math.round((Date.UTC(+m[3], +m[2] - 1, +m[1]) - Date.UTC(1899, 11, 30)) / 864e5) : null;
  }
  function segundos(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') return Math.round((v % 1) * 86400) % 86400;
    if (v instanceof Date) return v.getHours() * 3600 + v.getMinutes() * 60 + v.getSeconds();
    const m = txt(v).toLowerCase().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(a|p)?/);
    if (!m) return null;
    let h = +m[1]; if (m[4] === 'p' && h < 12) h += 12; if (m[4] === 'a' && h === 12) h = 0;
    return h * 3600 + +m[2] * 60 + (+m[3] || 0);
  }
  // Formato de tiempo de los archivos actuales de OTE: horas y minutos sin cero a la izquierda, "00" si son cero
  const tCorto = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return `${h || '00'}:${m || '00'}:${p2(s % 60)}`; };
  const MAYUS = s => txt(s).toUpperCase();
  // Redondeo como Excel (mitades hacia arriba)
  const f2 = v => xlRound(Number(v) || 0, 2).toFixed(2);
  const sinAcento = s => String(s).normalize('NFD').replace(/([AEIOUaeiou])[\u0300-\u036f]/g, '$1').normalize('NFC');
  const PROGRAMA = { CLONES: 'CLON' };
  /* Lote en OTE y STX: PROGRAMA-LOTE con el lote en dos dígitos (lote 1 del programa 15 = 15-01).
     Acepta 15-1, 15 - 1, 15_1 o solo 1 (con el programa de la fila). Lo que no es número (V1, vivero) queda igual. */
  function normLote(lote, prog) {
    const t = txt(lote).toUpperCase().replace(/\s+/g, ''); if (!t) return '';
    let m = t.match(/^(\d+)[-_.](\d+)$/);
    if (m) return `${Number(m[1])}-${p2(Number(m[2]))}`;
    m = t.match(/^\d+$/); const pn = txt(prog).match(/^\d+/);
    if (m && pn) return `${Number(pn[0])}-${p2(Number(t))}`;
    return t;
  }
  function contarLotes(antes, despues, cambios) { if (antes && antes.toUpperCase() !== despues) cambios.set(antes, despues); }
  const avisoLotes = (cambios, obs) => { if (cambios.size) obs.push(`${cambios.size} lotes se escribieron como PROGRAMA-LOTE de dos dígitos, p. ej. ` + [...cambios].slice(0, 6).map(([a, b]) => `${a} → ${b}`).join(', ') + '.'); };
  const programa = v => { const t = txt(v); return PROGRAMA[t.toUpperCase()] || t; };
  // Domingos y festivos de Colombia (Ley Emiliani): marcan GENERICBOOLEAN2 en la asistencia pagada
  function pascua(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451); return Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1); }
  const FEST = new Map();
  function festivos(y) {
    if (FEST.has(y)) return FEST.get(y);
    const D = 864e5, lunes = t => { const w = new Date(t).getUTCDay(); return w === 1 ? t : t + ((8 - w) % 7) * D; }, P = pascua(y);
    const s = new Set([Date.UTC(y, 0, 1), Date.UTC(y, 4, 1), Date.UTC(y, 6, 20), Date.UTC(y, 7, 7), Date.UTC(y, 11, 8), Date.UTC(y, 11, 25), P - 3 * D, P - 2 * D,
      ...[[0, 6], [2, 19], [5, 29], [7, 15], [9, 12], [10, 1], [10, 11]].map(([m, d]) => lunes(Date.UTC(y, m, d))), lunes(P + 39 * D), lunes(P + 60 * D), lunes(P + 68 * D)]);
    FEST.set(y, s); return s;
  }
  const dominicalOFestivo = serial => { const t = Date.UTC(1899, 11, 30) + serial * 864e5, d = new Date(t); return d.getUTCDay() === 0 || festivos(d.getUTCFullYear()).has(t); };

  /* ---------- Salida TXSTA / TXTA ---------- */
  const colsSta = () => H_STA.replace(/;$/, '').split(';'), colsTa = () => H_TA.replace(/;$/, '').split(';');
  function salida(regs) {
    const cs = colsSta(), ct = colsTa(), sta = [], ta = [];
    for (const v of regs) {
      sta.push(cs.map(k => String(v[k] == null ? '' : v[k]).replace(/;/g, ',')).join(';') + ';');
      const t = { ORDERID: v.ORDERID, LINENUMBER: v.LINENUMBER, SUBLINENUMBER: v.SUBLINENUMBER, EVENTTYPEID: v.EVENTTYPEID, 'POSITIONNAME 3': v.LINENUMBER };
      ta.push(ct.map(k => t[k] || '').join(';') + ';');
    }
    const join = (h, ls) => h + '\r\n' + ls.map(l => l + '\r\n').join('');
    return { txsta: join(H_STA, sta), txta: join(H_TA, ta), n: sta.length };
  }
  function base(cia, llave, cc, f, evento) {
    return { ORDERID: llave, LINENUMBER: String(cc), SUBLINENUMBER: ymd(f), EVENTTYPEID: evento, COMPENSATIONDATE: mdy(f), BUSINESSUNITNAME: CIAS[cia].bu };
  }
  const gn = (o, i, v) => { o['GENERICNUMBER' + i] = v; o['UNITTYPEFORGENERICNUMBER' + i] = 'QUANTITY'; };
  // Llaves únicas: si se repiten, se agrega _2, _3… y se avisa
  function unicas(regs, obs) {
    const vistos = new Map();
    for (const r of regs) {
      const k = r.ORDERID, n = (vistos.get(k) || 0) + 1; vistos.set(k, n);
      if (n > 1) { r.ORDERID = `${k}_${n}`; obs.push(`Llave repetida ${k}: se dejó como ${r.ORDERID}.`); }
      if (r.ORDERID.length > 40) obs.push(`La llave ${r.ORDERID} tiene ${r.ORDERID.length} caracteres (SAP admite 40).`);
    }
  }

  /* ---------- Lectores por estructura ---------- */
  function leerComun(T, obs, req) {
    const c = { cc: T.col('Cédula', 'Cedula', 'CC'), nombre: T.col('Nombre', 'Nombre Completo'), fecha: T.col('Fecha') };
    for (const k of req) if (c[k] < 0) throw new Error(`Falta la columna ${k === 'cc' ? 'Cédula' : k === 'fecha' ? 'Fecha' : k}.`);
    return c;
  }
  const valor = (r, i) => (i < 0 ? null : r[i]);

  // Asistencia (igual para OTE y STX)
  function asistencia(cia, labor, aoa) {
    const T = tabla(aoa), obs = [], c = leerComun(T, obs, ['cc', 'fecha']);
    const iCrit = T.col('Cod. Criterio', 'Codigo Criterio', 'Criterio Cod'), iDesc = T.col('Criterio'), iSub = T.col('Cod. Sub Labor'), iObs = T.col('Observación', 'Observacion');
    if (iCrit < 0) throw new Error('Falta la columna Cod. Criterio.');
    const regs = [], recs = [];
    T.filas.forEach((r, k) => {
      const cc = num(r[c.cc]), f = fecha(r[c.fecha]), cod = MAYUS(r[iCrit]);
      if (!cc || f == null || !cod) { obs.push(`Fila ${T.fila0 + k}: sin cédula, fecha o criterio; no se cargó.`); return; }
      const sub = MAYUS(valor(r, iSub)) || CAT.subAsis[labor];
      const desc = MAYUS(valor(r, iDesc)) || CAT.criterio[cod] || '';
      if (!CAT.criterio[cod] && !txt(valor(r, iDesc))) obs.push(`Fila ${T.fila0 + k}: criterio ${cod} sin descripción.`);
      const o = base(cia, `${prefijo(cia)}_${ymd(f)}_${cc}_${sub}`, cc, f, 'ET_ASISTENCIAS');
      Object.assign(o, { PRODUCTID: cod, VALUE: CAT.criterioPaga.has(cod) ? '1' : '0', UNITTYPEFORVALUE: 'QUANTITY', GENERICATTRIBUTE5: desc, GENERICBOOLEAN2: CAT.criterioPaga.has(cod) && dominicalOFestivo(f) ? '1' : '0' });
      regs.push(o); recs.push({ cc, nombre: txt(valor(r, c.nombre)), fecha: f, cod, desc, obs: txt(valor(r, iObs)) });
    });
    unicas(regs, obs);
    return { regs, recs, obs, evento: 'ET_ASISTENCIAS' };
  }

  // Otros destajos (igual para OTE y STX)
  function otros(cia, labor, aoa, fFin) {
    const T = tabla(aoa), obs = [], c = leerComun(T, obs, ['cc']);
    const iVal = T.col('Valor'), iCon = T.col('Concepto'), iTipo = T.col('Cod. Tipo', 'Codigo Tipo'), iTipoD = T.col('Tipo');
    if (iVal < 0) throw new Error('Falta la columna Valor.');
    const regs = [], recs = [];
    T.filas.forEach((r, k) => {
      const cc = num(r[c.cc]), v = num(r[iVal]); let f = c.fecha >= 0 ? fecha(r[c.fecha]) : null;
      if (f == null) f = fFin;
      if (!cc || v == null || f == null) { obs.push(`Fila ${T.fila0 + k}: sin cédula, valor o fecha; no se cargó.`); return; }
      const cod = MAYUS(valor(r, iTipo)) || 'DPN', concepto = txt(valor(r, iCon)) || 'OTROS DESTAJOS';
      const o = base(cia, `${prefijo(cia)}_${ymd(f)}_${cc}`, cc, f, 'ET_OTROS_DESTAJOS');
      Object.assign(o, { PRODUCTID: cod, VALUE: general(v, 2), UNITTYPEFORVALUE: 'COP', CHANNEL: 'OTROS DESTAJOS', GENERICATTRIBUTE6: concepto, GENERICATTRIBUTE23: MAYUS(valor(r, iTipoD)) || CAT.tipo[cod] || '' });
      regs.push(o); recs.push({ cc, nombre: txt(valor(r, c.nombre)), fecha: f, valor: v, concepto, cod });
    });
    unicas(regs, obs);
    return { regs, recs, obs, evento: 'ET_OTROS_DESTAJOS' };
  }

  // OTE Aplicadores: ET_PALMAS_RECORRIDAS (paga palmas recorridas)
  function oteAplicadores(cia, aoa) {
    const T = tabla(aoa), obs = [], c = leerComun(T, obs, ['cc', 'fecha']);
    const i = {
      sigla: T.col('Sigla Tipo Palma', 'Cod. Tipo Palma'), palma: T.col('Tipo Palma'), lote: T.col('Lote'), prog: T.col('Programa'),
      inf1: T.col('Inflorescencias 1ra Aplicación', 'Inflorescencias 1ra Aplicacion'), inf2: T.col('Inflorescencias 2da Aplicación', 'Inflorescencias 2da Aplicacion', 'Inflorescencias 2a Aplicación'), palmas: T.col('Palmas recorridas'), ha: T.col('HA', 'Ha'),
      hi: T.col('Hora Inicio'), hf: T.col('Hora Fin'), ti: T.col('Tiempo improductivo'), ae: T.col('Asistencias efectivas'),
    };
    for (const [k, n] of [['palmas', 'Palmas recorridas'], ['lote', 'Lote'], ['hi', 'Hora Inicio'], ['hf', 'Hora Fin']]) if (i[k] < 0) throw new Error(`Falta la columna ${n}.`);
    const recs = [];
    T.filas.forEach((r, k) => {
      const cc = num(r[c.cc]), f = fecha(r[c.fecha]);
      if (!cc || f == null) { obs.push(`Fila ${T.fila0 + k}: sin cédula o fecha; no se cargó.`); return; }
      const sigla = MAYUS(valor(r, i.sigla));
      recs.push({
        cc, nombre: txt(valor(r, c.nombre)), fecha: f, sigla, palma: txt(valor(r, i.palma)) || CAT.palmaOTE[sigla] || '', lote: normLote(r[i.lote], valor(r, i.prog)), loteOrig: txt(r[i.lote]), prog: txt(valor(r, i.prog)),
        inf1: num(valor(r, i.inf1)), inf2: num(valor(r, i.inf2)), palmas: num(r[i.palmas]) || 0, ha: num(valor(r, i.ha)) || 0,
        hi: segundos(r[i.hi]), hf: segundos(r[i.hf]), ti: segundos(valor(r, i.ti)) || 0, ae: num(valor(r, i.ae)) || 0, fila: T.fila0 + k,
      });
    });
    const cambiosA = new Map(); for (const x of recs) contarLotes(x.loteOrig, x.lote, cambiosA); avisoLotes(cambiosA, obs);
    // Por persona y día: secuencia por hora de inicio y el tiempo entre lotes se reparte por igual (GA21)
    const dias = new Map();
    for (const x of recs) { const k = x.cc + '|' + x.fecha; if (!dias.has(k)) dias.set(k, []); dias.get(k).push(x); }
    const regs = [];
    for (const lista of dias.values()) {
      // La secuencia sigue el orden del archivo; el tiempo entre lotes se mide con las horas ordenadas
      const ord = [...lista].sort((a, b) => (a.hi ?? 0) - (b.hi ?? 0));
      let hueco = 0;
      for (let j = 1; j < ord.length; j++) {
        const d = (ord[j].hi ?? 0) - (ord[j - 1].hf ?? 0);
        if (d < 0) obs.push(`Cédula ${ord[j].cc} el ${mdy(ord[j].fecha)}: las horas de los lotes ${ord[j - 1].lote} y ${ord[j].lote} se traslapan.`);
        else hueco += d;
      }
      const repartoExacto = hueco / lista.length, reparto = Math.floor(repartoExacto);
      // Asistencia efectiva: la calcula el traductor. 1 ÷ registros de la persona en el día (2 decimales);
      // el último registro toma el residuo para que el día sume exactamente 1.
      const aeParte = Math.round(100 / lista.length) / 100, aeUltima = Math.round((1 - aeParte * (lista.length - 1)) * 100) / 100;
      lista.forEach((x, j) => {
        if (x.hi == null || x.hf == null) obs.push(`Fila ${x.fila}: sin hora de inicio o fin.`);
        const o = base(cia, `${prefijo(cia)}_${ymd(x.fecha)}_${x.cc}_${x.lote}_${j + 1}`, x.cc, x.fecha, 'ET_PALMAS_RECORRIDAS');
        Object.assign(o, {
          PRODUCTID: x.sigla, PRODUCTNAME: x.palma, VALUE: general(x.palmas, 2), UNITTYPEFORVALUE: 'QUANTITY', CHANNEL: 'PALMAR ORIENTE',
          GENERICATTRIBUTE1: x.lote, GENERICATTRIBUTE3: hms12(x.hi), GENERICATTRIBUTE4: hms12(x.hf), GENERICATTRIBUTE15: x.prog,
          GENERICATTRIBUTE18: f2(x.ha), GENERICATTRIBUTE20: tCorto(x.ti), GENERICATTRIBUTE21: tCorto(reparto),
        });
        gn(o, 1, x.inf1 == null ? '' : general(x.inf1, 2)); gn(o, 2, f2(((x.hf ?? 0) - (x.hi ?? 0) - x.ti + repartoExacto) / 3600));
        gn(o, 3, f2(j === lista.length - 1 ? aeUltima : aeParte)); gn(o, 4, '0.00'); gn(o, 6, f2(x.ha));
        if (x.inf1 == null) o.UNITTYPEFORGENERICNUMBER1 = '';
        // GN5: Inflorescencias 2da Aplicación (campo numérico libre del TXSTA)
        gn(o, 5, x.inf2 == null ? '' : general(x.inf2, 2)); if (x.inf2 == null) o.UNITTYPEFORGENERICNUMBER5 = '';
        regs.push(o);
      });
    }
    unicas(regs, obs);
    return { regs, recs, obs, evento: 'ET_PALMAS_RECORRIDAS' };
  }

  // OTE Cosecha: ET_RACIMOS. GN6 = peso promedio por ZONA + PROGRAMA + TIPO DE PALMA (archivo de pesos promedio, sin lote)
  const tipoPalma = v => { const t = sinAcento(MAYUS(v)); return { COMERCIAL: 'C', HIBRIDO: 'H', HIBRIDA: 'H', 0: '' }[t] ?? t; };
  const claveGN6 = (z, p, t) => [MAYUS(z), MAYUS(programa(p)), tipoPalma(t)].join('|');
  function oteCosecha(cia, aoa, maestro) {
    const T = tabla(aoa), obs = [], c = leerComun(T, obs, ['cc', 'fecha']);
    const i = {
      contr: T.col('Contratación (Interno / Externo)', 'Contratacion', 'Tipo de Contratación (Interno / Externo)'), zona: T.col('Zona', 'Cod. Zona'),
      grupo: T.col('Cod. Grupo'), grupoD: T.col('Grupo'), sub: T.col('Cod. Sub Labor'), subD: T.col('Sub Labor'), lote: T.col('Lote'), prog: T.col('Programa'),
      temp: T.col('Temporada (A-ALTA / B-BAJA / M-MEDIA)', 'Temporada'), palma: T.col('Cod. Tipo Palma'), palmaD: T.col('Tipo Palma'), rac: T.col('Racimos'),
      ae: T.col('Asistencias Efectivas (Decimal no mayor a 1)', 'Asistencias Efectivas'),
    };
    for (const [k, n] of [['sub', 'Cod. Sub Labor'], ['rac', 'Racimos'], ['zona', 'Zona']]) if (i[k] < 0) throw new Error(`Falta la columna ${n}.`);
    const regs = [], recs = [], sinGN6 = new Set(), porLlave = new Map(), cambios = new Map();
    T.filas.forEach((r, k) => {
      const cc = num(r[c.cc]), f = fecha(r[c.fecha]);
      if (!cc || f == null) { obs.push(`Fila ${T.fila0 + k}: sin cédula o fecha; no se cargó.`); return; }
      const sub = MAYUS(r[i.sub]), loteO = txt(valor(r, i.lote)), lote = normLote(loteO, valor(r, i.prog)), zona = txt(valor(r, i.zona)); contarLotes(loteO, lote, cambios);
      const progN = valor(r, i.prog), prog = progN === 0 || progN === '0' || !lote ? '' : programa(progN);
      const grupo = MAYUS(valor(r, i.grupo)) || 'COS', grupoD = MAYUS(valor(r, i.grupoD)) || 'COSECHA';
      const pal = MAYUS(valor(r, i.palma)), palD = MAYUS(valor(r, i.palmaD)), palma = palD && palD !== '0' ? palD : MAYUS(CAT.palma[pal] || '');
      const tipoP = tipoPalma(pal) || tipoPalma(palD);
      let g6 = 0;
      if (lote) {
        const m = maestro && maestro.get(claveGN6(zona, prog, tipoP));
        if (m == null) sinGN6.add(`${zona || '(sin zona)'} · ${prog || '(sin programa)'} · ${tipoP || '(sin tipo de palma)'}`); else g6 = m;
      }
      const llave = `${prefijo(cia)}_${ymd(f)}_${cc}_${sub}_${lote}_1`, rac = Math.trunc(num(r[i.rac]) || 0), ae = num(valor(r, i.ae)) || 0;
      const prev = porLlave.get(llave);
      if (prev) { // mismo día, persona, sub labor y lote: se suman racimos y asistencia
        prev.rac += rac; prev.ae += ae; prev.o.VALUE = String(prev.rac); gn(prev.o, 3, f2(prev.ae));
        obs.push(`Fila ${T.fila0 + k}: repite cédula ${cc}, ${sub}, lote ${lote} el ${mdy(f)}; se sumó al registro anterior.`); return;
      }
      const o = base(cia, llave, cc, f, 'ET_RACIMOS');
      Object.assign(o, {
        PRODUCTID: sub, PRODUCTNAME: grupoD, VALUE: String(rac), UNITTYPEFORVALUE: 'INTEGER', CHANNEL: 'OTE COSECHA',
        GENERICATTRIBUTE1: lote, GENERICATTRIBUTE2: zona, GENERICATTRIBUTE3: '12:00:00 a. m.', GENERICATTRIBUTE4: '12:00:00 a. m.',
        GENERICATTRIBUTE7: sinAcento(MAYUS(valor(r, i.subD)) || MAYUS(CAT.cosSub[sub] || sub)), GENERICATTRIBUTE9: prog, GENERICATTRIBUTE13: zona, GENERICATTRIBUTE14: zona,
        GENERICATTRIBUTE15: grupo, GENERICATTRIBUTE16: grupoD, GENERICATTRIBUTE20: MAYUS(valor(r, i.contr)) || 'INTERNO',
        GENERICATTRIBUTE21: CAT.temporada[MAYUS(valor(r, i.temp))] || MAYUS(valor(r, i.temp)), GENERICATTRIBUTE22: palma,
      });
      gn(o, 2, '0.00'); gn(o, 3, f2(ae)); gn(o, 5, '0.00'); porLlave.set(llave, { o, rac, ae }); gn(o, 6, pyFixed(g6, 4));
      regs.push(o); recs.push({ cc, nombre: txt(valor(r, c.nombre)), fecha: f, sub, lote, zona, prog, racimos: num(r[i.rac]) || 0, gn6: g6 });
    });
    avisoLotes(cambios, obs);
    if (sinGN6.size) obs.push(`${sinGN6.size} combinación(es) zona · programa · tipo de palma sin peso promedio cargado (GN6 quedó en 0): ` + [...sinGN6].slice(0, 15).join('; ') + (sinGN6.size > 15 ? '…' : ''));
    unicas(regs, obs);
    return { regs, recs, obs, evento: 'ET_RACIMOS', sinGN6: sinGN6.size };
  }
  // Pesos promedio (GN6) de OTE Cosecha: columnas ZONA, PROGRAMA, Cod. Tipo Palma y PESO PROMEDIO. La llave es zona + programa + tipo de palma (sin lote).
  function leerMaestroGN6(aoa) {
    const MSG = 'El archivo de pesos promedio debe tener las columnas ZONA, PROGRAMA, Cod. Tipo Palma y PESO PROMEDIO.';
    const hi = aoa.findIndex(r => r && r.some(v => N(v) === 'PROGRAMA'));
    if (hi < 0) throw new Error(MSG);
    const h = aoa[hi].map(N), ix = (...ns) => { for (const n of ns) { const i = h.indexOf(N(n)); if (i >= 0) return i; } return -1; };
    const z = ix('Zona', 'Cod. Zona'), p = ix('Programa'), tp = ix('Cod. Tipo Palma', 'Código Tipo Palma', 'Tipo Palma'), v = ix('Peso promedio', 'Peso', 'GN6', 'Valor', 'Factor');
    if (z < 0 || p < 0 || tp < 0 || v < 0) throw new Error(MSG);
    const m = new Map(), dif = new Set(), malas = [];
    for (const [j, r] of aoa.slice(hi + 1).entries()) {
      if (!r || r[p] == null || txt(r[p]) === '') continue; const n = num(r[v]); if (n == null) continue;
      if (!CAT.palma[tipoPalma(r[tp])]) { malas.push(hi + 2 + j); continue; }
      const k = claveGN6(r[z], r[p], r[tp]); if (m.has(k) && m.get(k) !== n) dif.add(k); else if (!m.has(k)) m.set(k, n);
    }
    if (malas.length) throw new Error(`Cod. Tipo Palma vacío o no válido (debe ser C = Comercial o H = Híbrido) en la(s) fila(s): ${malas.slice(0, 15).join(', ')}${malas.length > 15 ? '…' : ''}.`);
    if (dif.size) throw new Error(`Estas zona · programa · tipo de palma aparecen con pesos distintos; deja un solo peso por combinación: ${[...dif].map(k => k.replaceAll('|', ' · ')).join(', ')}.`);
    if (!m.size) throw new Error('El archivo de pesos promedio no trae ninguna combinación zona · programa · tipo de palma con peso.');
    return m;
  }

  // STX Sanidad: ET_HECTARIAS
  function stxSanidad(cia, aoa) {
    const T = tabla(aoa), obs = [], c = leerComun(T, obs, ['cc', 'fecha']);
    const i = {
      palma: T.col('Código Tipo Palma', 'Codigo Tipo Palma', 'Cod. Tipo Palma'), palmaD: T.col('Tipo Palma'), grupo: T.col('Código Grupo', 'Codigo Grupo', 'Cod. Grupo'), grupoD: T.col('Grupo'),
      sub: T.col('Código Sub Labor', 'Codigo Sub Labor', 'Cod. Sub Labor'), subD: T.col('Sub Labor'), lote: T.col('Lote'), prog: T.col('Programa'), cant: T.col('Cantidad'), unidad: T.col('Unidad'),
      ae: T.col('Asistencias Efectivas (Decimal no mayor a 1)', 'Asistencias Efectivas'),
    };
    for (const [k, n] of [['sub', 'Código Sub Labor'], ['cant', 'Cantidad']]) if (i[k] < 0) throw new Error(`Falta la columna ${n}.`);
    const regs = [], recs = [], cambios = new Map();
    T.filas.forEach((r, k) => {
      const cc = num(r[c.cc]), f = fecha(r[c.fecha]);
      if (!cc || f == null) { obs.push(`Fila ${T.fila0 + k}: sin cédula o fecha; no se cargó.`); return; }
      const sub = txt(r[i.sub]).toUpperCase(), cat = CAT.sanSub[sub] || [], loteO = txt(valor(r, i.lote)), lote = normLote(loteO, valor(r, i.prog)); contarLotes(loteO, lote, cambios);
      if (!CAT.sanSub[sub] && !txt(valor(r, i.subD))) obs.push(`Fila ${T.fila0 + k}: sub labor ${sub} sin descripción.`);
      const grupo = MAYUS(valor(r, i.grupo)) || cat[1] || '', unidad = txt(valor(r, i.unidad)) || (CAT.sanSub[sub] ? cat[2] : '');
      const pal = MAYUS(valor(r, i.palma)), palD = txt(valor(r, i.palmaD));
      // Sanidad STX: sin secuencia al final (una fila por persona, día, sub labor y lote) para no pasar de 40 caracteres
      const o = base(cia, `${prefijo(cia)}_${ymd(f)}_${cc}_${sub}_${lote}`, cc, f, 'ET_HECTARIAS');
      Object.assign(o, {
        PRODUCTID: sub, VALUE: f2(num(r[i.cant]) || 0), UNITTYPEFORVALUE: 'QUANTITY', CHANNEL: 'SANITEX',
        GENERICATTRIBUTE1: lote, GENERICATTRIBUTE3: '12:00:00 a. m.', GENERICATTRIBUTE4: '12:00:00 a. m.',
        GENERICATTRIBUTE7: sub, GENERICATTRIBUTE8: MAYUS(valor(r, i.subD)) || MAYUS(cat[0] || ''), GENERICATTRIBUTE13: grupo,
        GENERICATTRIBUTE14: MAYUS(valor(r, i.grupoD)) || MAYUS(CAT.grupoSan[grupo] || ''), GENERICATTRIBUTE15: lote ? programa(valor(r, i.prog)) : '',
        GENERICATTRIBUTE16: unidad ? sinTildes(unidad) : 'NA', GENERICATTRIBUTE17: pal ? (palD && palD !== '0' ? palD : CAT.palma[pal] || '') : '',
        GENERICATTRIBUTE20: '00:00:00', GENERICATTRIBUTE21: '00:00:00',
      });
      gn(o, 2, '0.00'); gn(o, 3, f2(num(valor(r, i.ae)) || 0));
      regs.push(o); recs.push({ cc, nombre: txt(valor(r, c.nombre)), fecha: f, sub, lote, cantidad: num(r[i.cant]) || 0 });
    });
    avisoLotes(cambios, obs);
    unicas(regs, obs);
    return { regs, recs, obs, evento: 'ET_HECTARIAS' };
  }

  // Cuotas: se toman tal cual del archivo; quedan como tabla editable persona × cuota
  function cuotas(cia, labor, aoa) {
    const T = tabla(aoa), obs = [], c = leerComun(T, obs, ['cc']);
    const iCod = T.col('Cod. Tipo Quota', 'Cod. Tipo Cuota', 'Cuota'), iVal = T.col('Valor');
    if (iCod < 0 || iVal < 0) throw new Error('Faltan las columnas Cod. Tipo Quota y Valor.');
    const personas = new Map(), codigos = new Set(cuotasDe[labor] || []), fechas = [];
    T.filas.forEach((r, k) => {
      const cc = num(r[c.cc]), cod = MAYUS(r[iCod]), v = num(r[iVal]);
      if (!cc || !cod || v == null) { obs.push(`Fila ${T.fila0 + k}: sin cédula, cuota o valor; no se cargó.`); return; }
      if (!CAT.cuota[cod]) obs.push(`Fila ${T.fila0 + k}: la cuota ${cod} no está en el catálogo; se carga como PERCENT si el valor es ≤ 1, si no como COP.`);
      codigos.add(cod);
      if (c.fecha >= 0) { const f = fecha(r[c.fecha]); if (f != null) fechas.push(f); }
      const p = personas.get(cc) || { cc, nombre: txt(valor(r, c.nombre)), v: {} };
      if (p.v[cod] != null) obs.push(`Cédula ${cc}: la cuota ${cod} viene dos veces; se tomó la última.`);
      p.v[cod] = v; personas.set(cc, p);
    });
    return { personas, codigos: [...codigos], obs, fechas };
  }
  function unidadCuota(cod, v) { return CAT.cuota[cod] ? CAT.cuota[cod][1] : (Math.abs(v) <= 1 ? 'PERCENT' : 'COP'); }
  function plquCuotas(personas, codigos, ini, fin) {
    const L = ['QUOTANAME;POSITIONNAME;EFFECTIVESTARTDATE;EFFECTIVEENDDATE;VALUE;UNITTYPEFORVALUE;PERIODTYPENAME;DESCRIPTION;'];
    for (const cod of codigos) for (const p of personas.values()) {
      const v = p.v[cod]; if (v == null || v === '' || isNaN(v)) continue;
      L.push(`${cod};${p.cc};${ini};${fin};${pyFixed(Number(v), 2)};${unidadCuota(cod, v)};Semi-Month;;`);
    }
    return { text: L.join('\r\n') + '\r\n', lineas: L.length - 1 };
  }

  G.CIAS = CIAS;
  G.Cias = { normLote, CIAS, CAT, cuotasDe, prefijo, asistencia, otros, oteAplicadores, oteCosecha, leerMaestroGN6, stxSanidad, cuotas, plquCuotas, salida, unidadCuota, claveGN6 };
})(typeof window !== 'undefined' ? window : globalThis);
