(function () {
  'use strict';
  var cfg = window.PORTAL_CONFIG || {};
  var VISTAS = ['carga', 'login', 'sinacceso', 'consent', 'portal'];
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

  function cargar(sesion) {
    var correo = sesion.user.email;
    sb.rpc('mi_persona_id').then(function (r) {
      var pid = r.data;
      if (r.error || !pid) { texto('sin-correo', correo); mostrar('sinacceso'); return; }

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
    });
  }

  sb.auth.getSession().then(function (r) {
    if (r.data && r.data.session) cargar(r.data.session); else mostrar('login');
  });
})();
