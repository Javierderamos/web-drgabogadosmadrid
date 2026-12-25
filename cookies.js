/* Banner de consentimiento + carga condicionada de Google Tag Manager.
   GTM no se descarga ni se ejecuta hasta que el usuario pulsa "Aceptar". Solo se concede analytics_storage. */
(function(){
  /* Las páginas con formulario quedan excluidas de Analytics, salvo la portada (formulario con data-medir), que se mide solo con consentimiento. */
  var privada=!!document.querySelector('form.cform:not([data-medir])');
  var GTM_ID='GTM-P6VL3VSW',KEY='cookies-consent-v1',COOKIES_URL='cookies.html';
  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  var MAX=730*864e5; /* la decisión se vuelve a pedir a los 24 meses */
  function get(){try{
    var p=(localStorage.getItem(KEY)||'').split('|');
    if(!p[0])return null;
    if(!p[1]){set(p[0]);return p[0];}
    if(Date.now()-Number(p[1])>MAX){localStorage.removeItem(KEY);return null;}
    return p[0];
  }catch(e){return null;}}
  function set(v){try{localStorage.setItem(KEY,v+'|'+Date.now());}catch(e){}}
  /* Al rechazar o retirar el consentimiento se borran las cookies de Google Analytics */
  function borrar(){
    var h=location.hostname.split('.'),dom=[''];
    for(var i=0;i<h.length-1;i++)dom.push(';domain=.'+h.slice(i).join('.'));
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(/^_(ga|gid|gat)/.test(n))dom.forEach(function(d){document.cookie=n+'=;path=/;max-age=0'+d;});
    });
  }
  function loadGTM(){
    if(privada||window.__gtmLoaded)return;window.__gtmLoaded=true;
    gtag('consent','update',{analytics_storage:'granted'});
    dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    var s=document.createElement('script');s.async=true;
    s.src='https://www.googletagmanager.com/gtm.js?id='+GTM_ID;
    document.head.appendChild(s);
  }
  function close(){var b=document.getElementById('cookie-banner');if(b)b.remove();}
  function open(desde){
    if(document.getElementById('cookie-banner'))return;
    var c=get(),estado=c?'<p><strong>Su decisión actual: '+(c==='granted'?'aceptadas':'rechazadas')+'.</strong></p>':'';
    var b=document.createElement('div');b.id='cookie-banner';b.setAttribute('role','dialog');b.setAttribute('aria-label','Preferencias de cookies');
    b.innerHTML=estado+(privada?'<p>En esta página con formulario no se carga Google Analytics. Su elección se aplica a las demás páginas.</p>':'')+'<p>Usamos cookies de análisis de Google para contar las visitas y mejorar la web. Solo se activan si las acepta y puede cambiar de opinión cuando quiera. <a href="'+COOKIES_URL+'" >Política de cookies</a></p><div class="cb-btns"><button type="button" id="cb-no">Rechazar</button><button type="button" id="cb-si">Aceptar</button></div>';
    document.body.appendChild(b);
    if(desde)document.getElementById('cb-no').focus();
    document.getElementById('cb-si').onclick=function(){set('granted');close();loadGTM();};
    document.getElementById('cb-no').onclick=function(){
      var was=get();set('denied');borrar();close();
      if(was==='granted'||window.__gtmLoaded){gtag('consent','update',{analytics_storage:'denied'});location.reload();}
    };
  }
  function init(){
    var c=get();
    if(c==='granted')loadGTM();else if(c!=='denied')open();
    document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cookies-config]');if(t){e.preventDefault();open(true);}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
