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
  if (!document.querySelector('form.cform') && window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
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
  var fields = {};
  form.querySelectorAll('[data-field]').forEach(function (el) { fields[el.dataset.field] = el; });
  if (!status || ['nombre', 'telefono', 'area', 'cuando', 'mensaje', 'web', 'privacidad'].some(function (n) { return !fields[n]; })) return;
  var telRe = /^(\+?34)?[\s.-]?[6-9](?:[\s.-]?\d){8}$/;

  /* Si se llega desde una página de servicio, el asunto ya viene elegido */
  (function () {
    var r = document.referrer;
    if (!r || r.indexOf(location.origin + '/') !== 0 || !fields.area) return;
    var ruta = r.slice(location.origin.length).toLowerCase(), op = fields.area.options;
    for (var i = 0; i < op.length; i++) {
      var claves = op[i].text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{6,}/g) || [];
      if (claves.some(function (k) { return ruta.indexOf(k.slice(0, 6)) > -1; })) { op[i].selected = true; return; }
    }
  })();

  function setErr(name, msg) {
    var el = fields[name];
    var box = el && (el.closest('.field') || el.closest('.check'));
    if (!box) return;
    var err = box.querySelector('.err');
    box.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg || '';
    if (el.setAttribute) el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validar() {
    var ok = true, first = null;
    var nombre = fields.nombre.value.trim();
    var tel = fields.telefono.value.trim();
    var email = fields.email ? fields.email.value.trim() : '';
    var priv = fields.privacidad.checked;
    function fail(n, m) { setErr(n, m); ok = false; if (!first) first = fields[n]; }
    if (nombre.length < 2) fail('nombre', 'Indique su nombre.'); else setErr('nombre', '');
    if (!telRe.test(tel)) fail('telefono', 'Indique un teléfono español válido (9 cifras).'); else setErr('telefono', '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail('email', 'Revise el correo electrónico.'); else if (fields.email) setErr('email', '');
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
    var el = fields[n];
    if (!el) return;
    el.addEventListener('blur', function () { if (el.value.trim()) setErr(n, reglas[n](el.value.trim())); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true' && !reglas[n](el.value.trim())) setErr(n, ''); });
  });
  fields.privacidad.addEventListener('change', function () { if (this.checked) setErr('privacidad', ''); });

  function mostrar(cls, html) {
    status.className = 'form-status ' + cls;
    status.innerHTML = html;
    status.hidden = false;
    status.setAttribute('tabindex', '-1');
    status.focus();
  }

  /* Preparamos el borrador localmente. Los datos no forman parte de una URL ni se
     registran en Analytics. Solo se copian al portapapeles por petición expresa. */
  function limpiarBorrador() {
    status.hidden = true;
    status.replaceChildren();
  }
  form.addEventListener('input', limpiarBorrador);
  form.addEventListener('change', limpiarBorrador);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    limpiarBorrador();
    if (fields.web.value || !validar()) return;
    var f = fields;
    var txt = 'Hola, solicito una cita desde ' + sitio + '.\n' +
      'Nombre: ' + f.nombre.value.trim() + '\nTeléfono: ' + f.telefono.value.trim() +
      '\nAsunto: ' + f.area.value + '\nDisponibilidad: ' + f.cuando.value +
      (f.mensaje.value.trim() ? '\n\n' + f.mensaje.value.trim() : '') +
      '\n\nHe leído y acepto la política de privacidad.';
    var porCorreo = e.submitter && e.submitter.getAttribute('data-via') === 'correo';
    var enlace = porCorreo
      ? '<a class="btn btn-ghost" href="mailto:' + MAIL + '?subject=Solicitud%20de%20cita">Abrir correo</a>'
      : '<a class="btn btn-wa" href="https://wa.me/' + WA + '" target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>';
    mostrar('ok', '<strong>Solicitud preparada, aún no enviada</strong>' +
      '<span>Revise y copie el texto. Abra ' + (porCorreo ? 'su correo' : 'WhatsApp') +
      ', péguelo y pulse «Enviar». Le confirmaré la cita.</span>' +
      '<div class="field"><label for="cita-borrador">Texto de su solicitud</label>' +
      '<textarea id="cita-borrador" rows="8" readonly></textarea></div>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary" id="cita-copiar">Copiar texto</button>' +
      enlace + '</div><span id="cita-copia-estado" aria-live="polite"></span>' +
      '<span class="small">Urgencia penal: llame al <a href="tel:+34698418109">698 418 109</a>.</span>');
    var borrador = status.querySelector('#cita-borrador');
    var aviso = status.querySelector('#cita-copia-estado');
    borrador.value = txt;
    status.querySelector('#cita-copiar').addEventListener('click', function () {
      function manual() {
        borrador.focus();
        borrador.select();
        aviso.textContent = 'Copie el texto seleccionado manualmente y péguelo en su mensaje.';
      }
      if (!navigator.clipboard || !navigator.clipboard.writeText) { manual(); return; }
      navigator.clipboard.writeText(borrador.value).then(function () {
        aviso.textContent = 'Texto copiado. Abra el canal elegido y péguelo en el mensaje.';
      }, manual);
    });
  });
  form.removeAttribute('inert');
  form.hidden = false;
})();
