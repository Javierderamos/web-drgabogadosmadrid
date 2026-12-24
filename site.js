/* Javier de Ramos Abogados · script común (menú móvil, WhatsApp y formulario). Sin dependencias ni cookies. */
(function () {
  'use strict';
  var WA = '34698418109';
  var MAIL = 'javierderamos@icam.es';

  /* Menú móvil */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu-principal');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  /* Navegación rápida: el navegador adelanta la página al apuntar a un enlace propio */
  if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var reglasNav = document.createElement('script');
    reglasNav.type = 'speculationrules';
    reglasNav.textContent = JSON.stringify({ prefetch: [{ source: 'document', where: { href_matches: '/*' }, eagerness: 'moderate' }] });
    document.head.appendChild(reglasNav);
  }
  /* WhatsApp: mensaje predefinido y editable según la página */
  function tema() {
    var h1 = document.querySelector('main h1');
    return h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
  }
  function waUrl(texto) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto); }
  var sitio = location.hostname && location.hostname.indexOf('.') > 0 ? location.hostname.replace(/^www\./, '') : (document.body.getAttribute('data-site') || 'la web');
  var saludo = 'Hola, le escribo desde ' + sitio + ' (' + tema() + '). Quería consultarle sobre: ';
  document.querySelectorAll('a[data-wa]').forEach(function (a) { a.href = waUrl(saludo); });

  /* En pantallas pequeñas la cabecera se recoge al bajar y vuelve al subir */
  var cab = document.querySelector('.site-header'), yAnt = window.scrollY;
  if (cab) window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (Math.abs(y - yAnt) < 8) return;
    cab.classList.toggle('recogida', y > yAnt && y > 220 && !(nav && nav.classList.contains('open')) && !cab.contains(document.activeElement));
    yAnt = y;
  }, { passive: true });

  /* Medición de contactos: llamadas, WhatsApp y citas. Solo se registra si la persona ha aceptado las
     cookies de análisis (cookies.js). No se envían nombres, teléfonos ni el asunto de la consulta. */
  function medir(evento, datos) {
    if (!window.__gtmLoaded || !window.dataLayer) return;
    window.dataLayer.push(Object.assign({ event: evento }, datos || {}));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('tel:') === 0) medir('contacto_llamada', { linea: h.indexOf('698418109') > -1 ? 'movil' : 'despacho' });
    else if (h.indexOf('wa.me') > -1) medir('contacto_whatsapp');
    else if (h.indexOf('google.com/maps/search') > -1) medir('contacto_como_llegar');
    else if (/pedir-cita|#formulario/.test(h)) medir('boton_pedir_cita');
  });

  /* Formulario de cita */
  var form = document.querySelector('form.cform');
  if (!form) return;
  var status = form.parentNode.querySelector('.form-status');
  var telRe = /^(\+?34)?[\s.-]?[6-9](?:[\s.-]?\d){8}$/;

  /* Si se llega desde una página de servicio, el asunto ya viene elegido */
  (function () {
    var r = document.referrer;
    if (!r || r.indexOf(location.origin + '/') !== 0 || !form.elements.area) return;
    var ruta = r.slice(location.origin.length).toLowerCase(), op = form.elements.area.options;
    for (var i = 0; i < op.length; i++) {
      var claves = op[i].text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{6,}/g) || [];
      if (claves.some(function (k) { return ruta.indexOf(k.slice(0, 6)) > -1; })) { op[i].selected = true; return; }
    }
  })();

  function setErr(name, msg) {
    var el = form.elements[name];
    var box = el && (el.closest('.field') || el.closest('.check'));
    if (!box) return;
    var err = box.querySelector('.err');
    box.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg || '';
    if (el.setAttribute) el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validar() {
    var ok = true, first = null;
    var nombre = form.elements.nombre.value.trim();
    var tel = form.elements.telefono.value.trim();
    var email = form.elements.email ? form.elements.email.value.trim() : '';
    var priv = form.elements.privacidad.checked;
    function fail(n, m) { setErr(n, m); ok = false; if (!first) first = form.elements[n]; }
    if (nombre.length < 2) fail('nombre', 'Indique su nombre.'); else setErr('nombre', '');
    if (!telRe.test(tel)) fail('telefono', 'Indique un teléfono español válido (9 cifras).'); else setErr('telefono', '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail('email', 'Revise el correo electrónico.'); else if (form.elements.email) setErr('email', '');
    if (!priv) fail('privacidad', 'Debe aceptar la política de privacidad para enviar el formulario.'); else setErr('privacidad', '');
    if (first) first.focus();
    return ok;
  }
  /* Comprobación inmediata de cada campo al salir de él (sin mover el foco) */
  var reglas = {
    nombre: function (v) { return v.length < 2 ? 'Indique su nombre.' : ''; },
    telefono: function (v) { return telRe.test(v) ? '' : 'Indique un teléfono español válido (9 cifras).'; },
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Revise el correo electrónico.'; }
  };
  Object.keys(reglas).forEach(function (n) {
    var el = form.elements[n];
    if (!el) return;
    el.addEventListener('blur', function () { if (el.value.trim()) setErr(n, reglas[n](el.value.trim())); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true' && !reglas[n](el.value.trim())) setErr(n, ''); });
  });
  form.elements.privacidad.addEventListener('change', function () { if (this.checked) setErr('privacidad', ''); });

  function mostrar(cls, html) {
    status.className = 'form-status ' + cls;
    status.innerHTML = html;
    status.hidden = false;
    status.setAttribute('tabindex', '-1');
    status.focus();
  }

  /* Envío por WhatsApp al +34 698 418 109: se abre WhatsApp con la consulta redactada y la persona puede
     revisarla o completarla antes de mandarla. Ningún dato pasa por el servidor de la web. */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.elements.web && form.elements.web.value) return; /* campo trampa para bots */
    if (!validar()) return;
    var f = form.elements;
    var txt = 'Hola, solicito una cita desde ' + sitio + ' (' + tema() + ').\n' +
      'Nombre: ' + f.nombre.value.trim() + '\nTeléfono: ' + f.telefono.value.trim() +
      '\nAsunto: ' + f.area.value + (f.cuando ? '\nDisponibilidad: ' + f.cuando.value : '') + (f.mensaje.value.trim() ? '\n\n' + f.mensaje.value.trim() : '') +
      '\n\nHe leído y acepto la política de privacidad.';
    var url = waUrl(txt);
    var correo = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Solicitud de cita desde ' + sitio) + '&body=' + encodeURIComponent(txt);
    if (e.submitter && e.submitter.getAttribute('data-via') === 'correo') {
      medir('cita_solicitada', { via: 'correo' });
      location.href = correo;
      mostrar('ok', '<strong>Abriendo su correo…</strong><span>Revise el mensaje y envíelo a ' + MAIL + '. Si no se ha abierto, llame al <a href="tel:+34925910659">925 910 659</a>.</span>');
      return;
    }
    medir('cita_solicitada', { via: 'whatsapp' });
    window.open(url, "_blank", "noopener");
    mostrar('ok', '<strong>Abriendo WhatsApp…</strong><span>Revise el mensaje y pulse «Enviar» en WhatsApp para que me llegue. ' +
      'Si no se ha abierto, <a href="' + url + '" target="_blank" rel="noopener">pulse aquí para abrir WhatsApp</a> ' +
      'o escríbame a <a href="mailto:' + MAIL + '?subject=' + encodeURIComponent('Consulta desde ' + sitio) + '&body=' + encodeURIComponent(txt) + '">' + MAIL + '</a>.</span>' +
      '<span class="small">Urgencia penal: llame al <a href="tel:+34698418109">698 418 109</a>.</span>');
  });
})();
