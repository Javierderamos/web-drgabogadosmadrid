/* Banner de consentimiento + carga condicionada de Google Tag Manager.
   GTM no se descarga ni se ejecuta hasta que el usuario pulsa "Aceptar". Solo se concede analytics_storage. */
(function(){
  var GTM_ID='GTM-P6VL3VSW',KEY='cookies-consent-v1',COOKIES_URL='cookies.html';
  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  function get(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function set(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  function loadGTM(){
    if(window.__gtmLoaded)return;window.__gtmLoaded=true;
    gtag('consent','update',{analytics_storage:'granted'});
    dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    var s=document.createElement('script');s.async=true;
    s.src='https://www.googletagmanager.com/gtm.js?id='+GTM_ID;
    document.head.appendChild(s);
  }
  function close(){var b=document.getElementById('cookie-banner');if(b)b.remove();}
  function open(){
    if(document.getElementById('cookie-banner'))return;
    var b=document.createElement('div');b.id='cookie-banner';b.setAttribute('role','dialog');b.setAttribute('aria-label','Preferencias de cookies');
    b.innerHTML='<p>Utilizamos cookies de análisis (Google Analytics, a través de Google Tag Manager) para conocer cómo se usa esta web y mejorarla. Solo se activan si las acepta. Puede rechazarlas con la misma facilidad y cambiar su decisión en cualquier momento. <a href="'+COOKIES_URL+'" >Consultar política de cookies</a></p><div class="cb-btns"><button type="button" id="cb-no">Rechazar</button><button type="button" id="cb-si">Aceptar</button></div>';
    document.body.appendChild(b);
    document.getElementById('cb-si').onclick=function(){set('granted');close();loadGTM();};
    document.getElementById('cb-no').onclick=function(){
      var was=get();set('denied');close();
      if(was==='granted'||window.__gtmLoaded){gtag('consent','update',{analytics_storage:'denied'});location.reload();}
    };
  }
  function init(){
    var c=get();
    if(c==='granted')loadGTM();else if(c!=='denied')open();
    document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cookies-config]');if(t){e.preventDefault();open();}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
