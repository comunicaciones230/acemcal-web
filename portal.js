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

  function salir() { return sb.auth.signOut().then(function () { location.href = location.pathname; }); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-salir]'), function (b) { b.addEventListener('click', salir); });

  $('btn-entrar').addEventListener('click', function () {
    texto('login-aviso', '');
    sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })
      .then(function (r) { if (r.error) texto('login-aviso', 'No se pudo iniciar sesión. Intenta de nuevo.'); });
  });

  function fecha(f) {
    if (!f) return '';
    var p = String(f).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : f;
  }

  function pintar(persona, membresias, puntos, correo) {
    texto('p-nombre', persona.nombre);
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

  function tablaPuntos(puntos) {
    var caja = el('div', 'portal-tabla-caja'), t = el('table', 'portal-tabla');
    var th = el('thead'), tr = el('tr');
    ['Fecha', 'Actividad', 'Concepto', 'Puntos'].forEach(function (h, i) {
      var c = el('th', null, h); if (i === 3) c.style.textAlign = 'right'; tr.appendChild(c);
    });
    th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody');
    puntos.forEach(function (x) {
      var r = el('tr');
      [fecha(x.fecha), x.actividad, x.concepto || '', x.puntos].forEach(function (v, i) {
        r.appendChild(el('td', i === 3 ? 'num' : null, v == null ? '' : v));
      });
      tb.appendChild(r);
    });
    t.appendChild(tb); caja.appendChild(t);
    return caja;
  }

  function panelAdmin(correo, pid) {
    texto('a-sub', correo + ' · Administración');
    var mi = $('a-miperfil');
    mi.hidden = !pid;
    mi.onclick = function () { portalPersona(correo, pid); };
    mostrar('carga');

    Promise.all([
      pagina('personas', 'id,nombre,semestre,id_sia', 'id'),
      pagina('correos', 'email,persona_id', 'email'),
      pagina('membresias', 'persona_id,periodo', 'persona_id'),
      pagina('puntos', 'persona_id,puntos', 'id')
    ]).then(function (res) {
      var idx = {};
      res[0].forEach(function (p) { idx[p.id] = { p: p, correos: [], mem: [], pts: 0 }; });
      res[1].forEach(function (c) { if (idx[c.persona_id]) idx[c.persona_id].correos.push(c.email); });
      var ultimo = '';
      res[2].forEach(function (m) {
        if (idx[m.persona_id]) idx[m.persona_id].mem.push(m.periodo);
        if (m.periodo > ultimo) ultimo = m.periodo;
      });
      res[3].forEach(function (x) { if (idx[x.persona_id]) idx[x.persona_id].pts += Number(x.puntos || 0); });

      var lista = Object.keys(idx).map(function (k) { return idx[k]; })
        .sort(function (a, b) { return a.p.nombre.localeCompare(b.p.nombre, 'es'); });
      lista.forEach(function (x) { x.mem.sort(); x.busca = sinTildes([x.p.nombre, x.p.id_sia].concat(x.correos).join(' ')); });

      texto('a-n-personas', lista.length);
      texto('a-activos-titulo', ultimo ? 'Con membresía ' + ultimo : 'Con membresía');
      texto('a-n-activos', lista.filter(function (x) { return x.mem.indexOf(ultimo) !== -1; }).length);

      var MAX = 100;
      function pintarLista() {
        var q = sinTildes($('a-buscar').value).trim();
        var f = q ? lista.filter(function (x) { return x.busca.indexOf(q) !== -1; }) : lista;
        texto('a-conteo', f.length > MAX ? 'Mostrando los primeros ' + MAX + ' de ' + f.length + '. Escribe para filtrar.' : f.length + ' resultado(s).');
        var tb = $('a-tabla').querySelector('tbody'); tb.textContent = '';
        f.slice(0, MAX).forEach(function (x) {
          var tr = el('tr', 'fila-click'); tr.tabIndex = 0;
          tr.appendChild(el('td', null, x.p.nombre));
          tr.appendChild(el('td', null, x.correos.join(', ')));
          tr.appendChild(el('td', null, x.mem.length + (x.mem.length ? ' (' + x.mem[x.mem.length - 1] + ')' : '')));
          tr.appendChild(el('td', 'num', Math.round(x.pts * 100) / 100));
          var abrir = function () { detalle(x); };
          tr.addEventListener('click', abrir);
          tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') abrir(); });
          tb.appendChild(tr);
        });
      }
      $('a-buscar').oninput = pintarLista;
      pintarLista();
      mostrar('admin');
    }).catch(function () {
      mostrar('admin');
      texto('a-conteo', 'No se pudieron cargar los datos. Recarga la página.');
    });
  }

  function detalle(x) {
    var cont = $('a-detalle'); cont.hidden = false; cont.textContent = '';
    cont.appendChild(el('h3', null, x.p.nombre));
    cont.appendChild(el('p', 'portal-sub', [x.p.semestre ? 'Semestre ' + x.p.semestre : '', x.p.id_sia ? 'ID SIA ' + x.p.id_sia : ''].filter(Boolean).join(' · ')));
    cont.appendChild(el('p', 'portal-sub', 'Correos: ' + x.correos.join(', ')));
    var ul = el('ul', 'chips');
    x.mem.slice().reverse().forEach(function (p) { ul.appendChild(el('li', null, p)); });
    cont.appendChild(el('h3', null, 'Membresías'));
    cont.appendChild(x.mem.length ? ul : el('p', 'portal-sub', 'Sin membresías registradas.'));
    cont.appendChild(el('h3', null, 'Puntos (' + (Math.round(x.pts * 100) / 100) + ')'));
    var hueco = el('div'); cont.appendChild(hueco);
    sb.from('puntos').select('fecha,actividad,concepto,puntos').eq('persona_id', x.p.id).order('fecha', { ascending: false })
      .then(function (r) {
        var d = r.data || [];
        hueco.appendChild(d.length ? tablaPuntos(d) : el('p', 'portal-sub', 'Sin puntos registrados.'));
      });
    cont.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
