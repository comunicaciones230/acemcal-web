(function () {
  'use strict';
  var cfg = window.PORTAL_CONFIG || {};
  var VISTAS = ['carga', 'login', 'sinacceso', 'consent', 'portal', 'admin'];
  function $(id) { return document.getElementById(id); }
  function mostrar(v) { VISTAS.forEach(function (n) { $('vista-' + n).hidden = (n !== v); }); }
  function texto(id, t) { $(id).textContent = t == null ? '' : String(t); }

  var configurado = cfg.url && cfg.anonKey && !/PEGA_AQUI/.test(cfg.url + cfg.anonKey);
  if (!configurado || !window.supabase) {
    mostrar('login');
    texto('login-aviso', 'El portal aún no está configurado.');
    $('btn-entrar').disabled = true;
    return;
  }

  var sb = window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' }
  });
  var VERSION = cfg.versionConsentimiento || '1';

  function salir() { return sb.auth.signOut().then(function () { location.href = '/portal'; }); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-salir]'), function (b) { b.addEventListener('click', salir); });

  $('btn-entrar').addEventListener('click', function () {
    texto('login-aviso', '');
    sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/portal.html' } })
      .then(function (r) { if (r.error) texto('login-aviso', 'No se pudo iniciar sesión. Intenta de nuevo.'); });
  });

  function fecha(f) {
    if (!f) return '';
    var p = String(f).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : f;
  }

  function pintar(persona, membresias, puntos, correo) {
    texto('p-nombre', persona.nombre);
    /* Iniciales en el círculo del saludo (p. ej. «María Fernanda López» → «MF») */
    var av = $('p-avatar');
    if (av) av.textContent = String(persona.nombre || '').trim().split(/\s+/).slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    texto('p-sub', [correo, persona.semestre ? 'Semestre ' + persona.semestre : ''].filter(Boolean).join(' · '));

    var total = puntos.reduce(function (s, x) { return s + Number(x.puntos || 0); }, 0);
    texto('p-total', Math.round(total * 100) / 100);

    var ul = $('p-membresias'); ul.textContent = '';
    membresias.map(function (m) { return m.periodo; }).sort().reverse().forEach(function (p) {
      var li = document.createElement('li'); li.textContent = p; ul.appendChild(li);
    });
    $('p-mem-vacio').hidden = membresias.length > 0;

    var tb = $('p-tabla').querySelector('tbody'); tb.textContent = '';
    puntos.forEach(function (x) {
      var tr = document.createElement('tr');
      [fecha(x.fecha), x.actividad, x.concepto || '', x.puntos].forEach(function (v, i) {
        var td = document.createElement('td'); td.textContent = v == null ? '' : v;
        if (i === 3) td.className = 'num';
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    $('p-tabla').hidden = !puntos.length;
    $('p-pts-vacio').hidden = puntos.length > 0;
    mostrar('portal');
  }

  function portalPersona(correo, pid) {
      Promise.all([
        sb.from('personas').select('id,nombre,semestre').eq('id', pid).maybeSingle(),
        sb.from('membresias').select('periodo').eq('persona_id', pid),
        sb.from('puntos').select('fecha,actividad,concepto,puntos').eq('persona_id', pid).order('fecha', { ascending: false }),
        sb.from('consentimientos').select('version').eq('persona_id', pid).eq('version', VERSION)
      ]).then(function (res) {
        var persona = res[0].data;
        if (!persona) { texto('sin-correo', correo); mostrar('sinacceso'); return; }

        if (!(res[3].data || []).length) {
          var chk = $('chk-consent'), btn = $('btn-consent');
          chk.checked = false; btn.disabled = true;
          chk.onchange = function () { btn.disabled = !chk.checked; };
          btn.onclick = function () {
            btn.disabled = true; texto('consent-aviso', '');
            sb.from('consentimientos').insert({ persona_id: pid, version: VERSION }).then(function (w) {
              if (w.error) { texto('consent-aviso', 'No se pudo guardar tu autorización. Intenta de nuevo.'); btn.disabled = false; return; }
              pintar(persona, res[1].data || [], res[2].data || [], correo);
            });
          };
          mostrar('consent');
          return;
        }
        pintar(persona, res[1].data || [], res[2].data || [], correo);
      });
  }

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function sinTildes(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  /* Lee una tabla completa de 1000 en 1000 (el límite por consulta de Supabase). */
  function pagina(tabla, cols, orden) {
    var out = [];
    function paso(i) {
      return sb.from(tabla).select(cols).order(orden).range(i, i + 999).then(function (r) {
        if (r.error) throw r.error;
        var d = r.data || [];
        out = out.concat(d);
        return d.length === 1000 ? paso(i + 1000) : out;
      });
    }
    return paso(0);
  }

  function tablaPuntos(puntos, onQuitar) {
    var caja = el('div', 'portal-tabla-caja'), t = el('table', 'portal-tabla');
    var th = el('thead'), tr = el('tr');
    ['Fecha', 'Actividad', 'Concepto', 'Puntos'].concat(onQuitar ? [''] : []).forEach(function (h, i) {
      var c = el('th', null, h); if (i === 3) c.style.textAlign = 'right'; tr.appendChild(c);
    });
    th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody');
    puntos.forEach(function (x) {
      var r = el('tr');
      [fecha(x.fecha), x.actividad, x.concepto || '', x.puntos].forEach(function (v, i) {
        r.appendChild(el('td', i === 3 ? 'num' : null, v == null ? '' : v));
      });
      if (onQuitar) {
        var td = el('td'), b = el('button', 'boton claro mini', 'Quitar'); b.type = 'button';
        b.addEventListener('click', function () { onQuitar(x, b); });
        td.appendChild(b); r.appendChild(td);
      }
      tb.appendChild(r);
    });
    t.appendChild(tb); caja.appendChild(t);
    return caja;
  }

  var ADM = { lista: [], ultimo: '' };
  function nf(n) { return Math.round(n * 100) / 100; }

  /* Lee los datos del panel y pinta tablero y lista (se puede repetir sin cambiar de vista). */
  function cargarAdmin() {
    return Promise.all([
      pagina('personas', 'id,nombre,semestre,id_sia', 'id'),
      pagina('correos', 'email,persona_id', 'email'),
      pagina('membresias', 'persona_id,periodo', 'persona_id'),
      pagina('puntos', 'persona_id,puntos,actividad,concepto', 'id')
    ]).then(function (res) {
      var idx = {}, acts = {}, total = 0, ultimo = '';
      res[0].forEach(function (p) { idx[p.id] = { p: p, correos: [], mem: [], pts: 0 }; });
      res[1].forEach(function (c) { if (idx[c.persona_id]) idx[c.persona_id].correos.push(c.email); });
      res[2].forEach(function (m) {
        if (idx[m.persona_id]) idx[m.persona_id].mem.push(m.periodo);
        if (m.periodo > ultimo) ultimo = m.periodo;
      });
      res[3].forEach(function (x) {
        var v = Number(x.puntos || 0); total += v;
        if (idx[x.persona_id]) idx[x.persona_id].pts += v;
        if (x.concepto !== 'Membresía') { acts[x.actividad] = (acts[x.actividad] || 0) + 1; }
      });
      var lista = Object.keys(idx).map(function (k) { return idx[k]; })
        .sort(function (a, b) { return a.p.nombre.localeCompare(b.p.nombre, 'es'); });
      lista.forEach(function (x) { x.mem.sort(); x.busca = sinTildes([x.p.nombre, x.p.id_sia].concat(x.correos).join(' ')); });
      ADM.lista = lista; ADM.ultimo = ultimo;

      texto('a-n-personas', lista.length);
      texto('a-activos-titulo', ultimo ? 'Con membresía ' + ultimo : 'Con membresía');
      texto('a-n-activos', lista.filter(function (x) { return x.mem.indexOf(ultimo) !== -1; }).length);
      texto('a-n-puntos', nf(total));
      texto('a-n-acts', Object.keys(acts).length);

      var ol = $('a-top-personas'); ol.textContent = '';
      var top = lista.filter(function (x) { return x.pts > 0; }).sort(function (a, b) { return b.pts - a.pts; }).slice(0, 10);
      if (!top.length) ol.appendChild(el('p', 'portal-sub', 'Aún no hay puntos registrados.'));
      top.forEach(function (x) {
        var li = el('li', 'fila-click'); li.tabIndex = 0;
        li.appendChild(el('span', null, x.p.nombre)); li.appendChild(el('b', null, nf(x.pts)));
        li.addEventListener('click', function () { detalle(x); });
        li.addEventListener('keydown', function (e) { if (e.key === 'Enter') detalle(x); });
        ol.appendChild(li);
      });
      var cont = $('a-top-acts'); cont.textContent = '';
      var ta = Object.keys(acts).map(function (k) { return { k: k, n: acts[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 8);
      if (!ta.length) cont.appendChild(el('p', 'portal-sub', 'Aún no hay actividades registradas.'));
      ta.forEach(function (a) {
        var f = el('div', 'barra-act'), t = el('div', 'barra-txt'), bg = el('div', 'barra-fondo'), r = el('i');
        t.appendChild(el('span', null, a.k)); t.appendChild(el('b', null, a.n));
        r.style.width = Math.max(6, Math.round(a.n / ta[0].n * 100)) + '%';
        bg.appendChild(r); f.appendChild(t); f.appendChild(bg); cont.appendChild(f);
      });

      var MAX = 100;
      function pintarLista() {
        var q = sinTildes($('a-buscar').value).trim(), fl = $('a-filtro').value;
        var f = lista.filter(function (x) {
          if (q && x.busca.indexOf(q) === -1) return false;
          if (fl === 'con') return x.mem.indexOf(ultimo) !== -1;
          if (fl === 'sin') return x.mem.indexOf(ultimo) === -1;
          if (fl === 'pts') return x.pts > 0;
          if (fl === 'nopts') return x.pts <= 0;
          return true;
        });
        texto('a-conteo', f.length > MAX ? 'Mostrando los primeros ' + MAX + ' de ' + f.length + '. Escribe o filtra para ver otros.' : f.length + ' resultado(s).');
        var tb = $('a-tabla').querySelector('tbody'); tb.textContent = '';
        f.slice(0, MAX).forEach(function (x) {
          var tr = el('tr', 'fila-click'); tr.tabIndex = 0;
          var c1 = el('td', null, x.p.nombre); c1.appendChild(el('div', 'portal-sub', x.p.id_sia ? 'ID SIA ' + x.p.id_sia : 'sin ID SIA'));
          var c3 = el('td');
          if (x.mem.indexOf(ultimo) !== -1) c3.appendChild(el('span', 'etq ok', ultimo));
          else if (x.mem.length) c3.appendChild(el('span', 'etq mem', 'Última ' + x.mem[x.mem.length - 1]));
          else c3.appendChild(el('span', 'etq er', 'Sin membresía'));
          tr.appendChild(c1);
          tr.appendChild(el('td', null, x.correos.join(', ')));
          tr.appendChild(c3);
          tr.appendChild(el('td', 'num', nf(x.pts)));
          var abrir = function () { detalle(x); };
          tr.addEventListener('click', abrir);
          tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') abrir(); });
          tb.appendChild(tr);
        });
      }
      $('a-buscar').oninput = pintarLista;
      $('a-filtro').onchange = pintarLista;
      pintarLista();
    });
  }

  function panelAdmin(correo, pid) {
    texto('a-sub', correo + ' · Administración');
    var mi = $('a-miperfil');
    mi.hidden = !pid;
    mi.onclick = function () { portalPersona(correo, pid); };
    mostrar('carga');
    cargarAdmin().then(function () { mostrar('admin'); }).catch(function () {
      mostrar('admin');
      texto('a-conteo', 'No se pudieron cargar los datos. Recarga la página.');
    });
  }

  function cerrarDetalle() { $('a-detalle').hidden = true; $('a-fondo').hidden = true; }
  $('a-fondo').addEventListener('click', cerrarDetalle);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarDetalle(); });

  function detalle(x) {
    var cont = $('a-detalle'); cont.hidden = false; $('a-fondo').hidden = false; cont.textContent = '';
    var cab = el('div', 'drawer-cab'), cx = el('button', 'boton claro mini', 'Cerrar'); cx.type = 'button'; cx.addEventListener('click', cerrarDetalle);
    cab.appendChild(el('h3', null, x.p.nombre)); cab.appendChild(cx); cont.appendChild(cab);
    cont.appendChild(el('p', 'portal-sub', [x.p.semestre ? 'Semestre ' + x.p.semestre : '', x.p.id_sia ? 'ID SIA ' + x.p.id_sia : ''].filter(Boolean).join(' · ')));
    cont.appendChild(el('p', 'portal-sub', 'Correos: ' + x.correos.join(', ')));
    var ul = el('ul', 'chips');
    x.mem.slice().reverse().forEach(function (p) { ul.appendChild(el('li', null, p)); });
    cont.appendChild(el('h3', null, 'Membresías'));
    cont.appendChild(x.mem.length ? ul : el('p', 'portal-sub', 'Sin membresías registradas.'));
    cont.appendChild(el('h3', null, 'Puntos (' + (Math.round(x.pts * 100) / 100) + ')'));
    var hueco = el('div'); cont.appendChild(hueco);
    sb.from('puntos').select('id,fecha,actividad,concepto,puntos').eq('persona_id', x.p.id).order('fecha', { ascending: false })
      .then(function (r) {
        var d = r.data || [];
        hueco.appendChild(d.length ? tablaPuntos(d, function (pt, btn) {
          if (!window.confirm('¿Quitar el punto de «' + pt.actividad + '» a ' + x.p.nombre + '?')) return;
          btn.disabled = true;
          llamar('admin_borrar_punto', { p_punto: pt.id }).then(cargarAdmin).then(function () {
            var n = ADM.lista.filter(function (y) { return y.p.id === x.p.id; })[0];
            if (n) detalle(n);
          }).catch(function (e) { btn.disabled = false; window.alert('No se pudo quitar: ' + e.message); });
        }) : el('p', 'portal-sub', 'Sin puntos registrados.'));
      });
  }

  /* ---------- Coordinar puntos (solo administración) ---------- */
  function llamar(nombre, args) {
    return sb.rpc(nombre, args || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; });
  }
  function aviso(id, t, ok) { var e = $(id); e.textContent = t || ''; e.className = 'portal-aviso' + (ok ? ' ok' : ''); }
  function nombreN(s) { return sinTildes(s).replace(/\s+/g, ' ').trim(); }
  function esNombre(t) { return !/^\d{3,6}$/.test(t) && t.indexOf('@') < 0; }
  function periodoDe(f) { if (!f) return ''; return f.slice(0, 4) + '-' + (Number(f.slice(5, 7)) <= 6 ? 1 : 2); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-apestana]'), function (b) {
    b.addEventListener('click', function () {
      ['resumen', 'miembros', 'puntos'].forEach(function (t) { $('a-' + t).hidden = (t !== b.getAttribute('data-apestana')); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-apestana]'), function (x) { x.classList.toggle('activa', x === b); });
      if (b.getAttribute('data-apestana') === 'puntos') cargarLotes();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-ir]'), function (b) {
    b.addEventListener('click', function () { document.querySelector('[data-apestana=' + b.getAttribute('data-ir') + ']').click(); });
  });
  $('c-fecha').addEventListener('change', function () { $('c-per').value = periodoDe($('c-fecha').value); });

  var plan = [];
  function buscarPersona(txt) {
    var t = txt.trim(), n = nombreN(t), L = ADM.lista, r;
    if (/^\d{3,6}$/.test(t)) return { c: L.filter(function (x) { return String(x.p.id_sia) === t; }), m: 'ID SIA' };
    if (t.indexOf('@') > 0) return { c: L.filter(function (x) { return x.correos.some(function (c) { return c.toLowerCase() === n; }); }), m: 'correo' };
    r = L.filter(function (x) { return nombreN(x.p.nombre) === n; });
    if (r.length) return { c: r, m: 'nombre' };
    var tk = n.split(' ').filter(function (k) { return k.length > 1; });
    r = tk.length < 2 ? [] : L.filter(function (x) { var nn = nombreN(x.p.nombre); return tk.every(function (k) { return nn.indexOf(k) >= 0; }); });
    return { c: r, m: 'nombre parecido' };
  }

  function pintarPlan() {
    var ok = 0, am = 0, no = 0, tb = $('c-filas'); tb.textContent = '';
    plan.forEach(function (e) {
      var tr = el('tr'), celda = el('td'), est = el('td'), tag;
      tr.appendChild(el('td', null, e.txt));
      if (e.c.length === 1) {
        ok++; celda.textContent = e.c[0].p.nombre + ' · ' + (e.c[0].p.id_sia || 'sin ID');
        tag = el('span', 'etq ' + (e.m === 'nombre parecido' ? 'av' : 'ok'), e.m);
      } else if (e.c.length > 1) {
        am++;
        var s = el('select', 'c-sel'); s.appendChild(el('option', null, '— elige —')).value = '';
        e.c.forEach(function (x) { var o = el('option', null, x.p.nombre + ' (' + (x.p.id_sia || 'sin ID') + ')'); o.value = x.p.id; if (e.sel === x.p.id) o.selected = true; s.appendChild(o); });
        s.addEventListener('change', function () { e.sel = s.value; });
        celda.appendChild(s); tag = el('span', 'etq av', 'varias coincidencias');
      } else {
        no++;
        if (esNombre(e.txt)) {
          var lb = el('label', 'c-chk'), ck = el('input'); ck.type = 'checkbox'; ck.checked = e.nuevo;
          ck.addEventListener('change', function () { e.nuevo = ck.checked; });
          lb.appendChild(ck); lb.appendChild(document.createTextNode(' crear persona nueva')); celda.appendChild(lb);
        } else { celda.textContent = 'Ese ID o correo no está en el portal; agrégala antes con su nombre.'; }
        tag = el('span', 'etq er', 'no encontrada');
      }
      est.appendChild(tag); tr.appendChild(celda); tr.appendChild(est); tb.appendChild(tr);
    });
    texto('c-resumen', ok + ' encontradas · ' + am + ' por elegir · ' + no + ' no encontradas');
  }

  $('c-cruzar').addEventListener('click', function () {
    var ls = $('c-lista').value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!ls.length) { aviso('c-res', 'Pega al menos una persona.'); return; }
    aviso('c-res', '');
    plan = ls.map(function (t) { var b = buscarPersona(t); return { txt: t, c: b.c, m: b.m, sel: '', nuevo: false }; });
    pintarPlan(); $('c-prev').hidden = false;
  });

  $('c-guardar').addEventListener('click', function () {
    var act = $('c-act').value.trim(), pts = parseFloat($('c-pts').value), items = [], vistos = {};
    if (!act) { aviso('c-res', 'Falta el nombre de la actividad.'); return; }
    if (!(pts > 0)) { aviso('c-res', 'Los puntos deben ser mayores que 0.'); return; }
    plan.forEach(function (e) {
      var id = e.c.length === 1 ? e.c[0].p.id : e.sel;
      if (id) { if (!vistos[id]) { vistos[id] = 1; items.push({ persona_id: id }); } }
      else if (e.c.length === 0 && e.nuevo && esNombre(e.txt)) items.push({ nuevo: { nombre: e.txt } });
    });
    if (!items.length) { aviso('c-res', 'No hay personas para guardar. Elige una coincidencia o marca «crear persona nueva».'); return; }
    if (!window.confirm('Se guardarán ' + pts + ' punto(s) para ' + items.length + ' persona(s) en «' + act + '». ¿Continuar?')) return;
    var btn = $('c-guardar'); btn.disabled = true;
    llamar('admin_confirmar_carga', { p_actividad: act, p_fecha: $('c-fecha').value || null, p_concepto: $('c-con').value,
      p_periodo: $('c-per').value || null, p_puntos: pts, p_items: items }).then(function (r) {
      aviso('c-res', 'Listo: ' + r.insertados + ' guardados' + (r.ya_tenian ? ', ' + r.ya_tenian + ' ya tenían ese punto' : '') +
        (r.personas_nuevas ? ', ' + r.personas_nuevas + ' personas nuevas' : '') + '.', true);
      plan = []; $('c-lista').value = ''; $('c-prev').hidden = true;
      return cargarAdmin().then(cargarLotes);
    }).catch(function (e) { aviso('c-res', 'No se guardó: ' + e.message); }).then(function () { btn.disabled = false; });
  });

  function cargarLotes() {
    return llamar('admin_lotes').then(function (d) {
      var tb = $('c-lotes'); tb.textContent = '';
      if (!d.length) { var v = el('tr'); var c = el('td', 'portal-sub', 'Aún no hay cargas hechas desde la web.'); c.colSpan = 5; v.appendChild(c); tb.appendChild(v); }
      d.forEach(function (l) {
        var tr = el('tr'), a = el('td');
        a.appendChild(document.createTextNode(l.actividad));
        a.appendChild(el('div', 'portal-sub', l.fecha ? fecha(l.fecha) : 'sin fecha'));
        tr.appendChild(el('td', null, String(l.creado || '').slice(0, 16).replace('T', ' ')));
        tr.appendChild(a); tr.appendChild(el('td', 'num', l.puntos)); tr.appendChild(el('td', 'num', l.filas));
        var td = el('td'), b = el('button', 'boton claro mini', 'Deshacer'); b.type = 'button';
        b.addEventListener('click', function () {
          if (!window.confirm('¿Deshacer esta carga? Se borran sus puntos.')) return;
          b.disabled = true;
          llamar('admin_deshacer_lote', { p_lote: l.id }).then(function (r) {
            aviso('c-lmsg', 'Se quitaron ' + r.eliminados + ' puntos.', true);
            return cargarAdmin().then(cargarLotes);
          }).catch(function (e) { b.disabled = false; aviso('c-lmsg', e.message); });
        });
        td.appendChild(b); tr.appendChild(td); tb.appendChild(tr);
      });
    }).catch(function (e) { aviso('c-lmsg', 'No se pudieron leer las cargas: ' + e.message + ' (¿ya ejecutaste 4_panel_puntos.sql?)'); });
  }

  function cargar(sesion) {
    var correo = sesion.user.email;
    Promise.all([sb.rpc('es_admin'), sb.rpc('mi_persona_id')]).then(function (r) {
      var esAdmin = r[0].data === true, pid = r[1].data;
      if (esAdmin) { panelAdmin(correo, pid); return; }
      if (r[1].error || !pid) { texto('sin-correo', correo); mostrar('sinacceso'); return; }
      portalPersona(correo, pid);
    });
  }

  sb.auth.getSession().then(function (r) {
    if (r.data && r.data.session) cargar(r.data.session); else mostrar('login');
  });
})();
