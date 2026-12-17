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

  /* WhatsApp: mensaje predefinido y editable según la página */
  function tema() {
    var h1 = document.querySelector('main h1');
    return h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
  }
  function waUrl(texto) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto); }
  var sitio = location.hostname && location.hostname.indexOf('.') > 0 ? location.hostname.replace(/^www\./, '') : (document.body.getAttribute('data-site') || 'la web');
  var saludo = 'Hola, le escribo desde ' + sitio + ' (' + tema() + '). Quería consultarle sobre: ';
  document.querySelectorAll('a[data-wa]').forEach(function (a) { a.href = waUrl(saludo); });

  /* Formulario de contacto */
  var form = document.querySelector('form.cform');
  if (!form) return;
  var status = form.parentNode.querySelector('.form-status');
  var telRe = /^(\+?34)?[\s.-]?[6-9](?:[\s.-]?\d){8}$/;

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
    var txt = 'Hola, le escribo desde el formulario de ' + sitio + ' (' + tema() + ').\n' +
      'Nombre: ' + f.nombre.value.trim() + '\nTeléfono: ' + f.telefono.value.trim() +
      '\nAsunto: ' + f.area.value + (f.mensaje.value.trim() ? '\n\n' + f.mensaje.value.trim() : '') +
      '\n\nHe leído y acepto la política de privacidad.';
    var url = waUrl(txt);
    window.open(url, "_blank", "noopener");
    mostrar('ok', '<strong>Abriendo WhatsApp…</strong><span>Revise el mensaje y pulse «Enviar» en WhatsApp para que me llegue. ' +
      'Si no se ha abierto, <a href="' + url + '" target="_blank" rel="noopener">pulse aquí para abrir WhatsApp</a> ' +
      'o escríbame a <a href="mailto:' + MAIL + '?subject=' + encodeURIComponent('Consulta desde ' + sitio) + '&body=' + encodeURIComponent(txt) + '">' + MAIL + '</a>.</span>' +
      '<span class="small">Urgencia penal: llame al <a href="tel:+34698418109">698 418 109</a>.</span>');
  });
})();
