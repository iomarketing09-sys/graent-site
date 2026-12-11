/* ============================================================
   GRAENT S.A. DE C.V. — main.js
   Sitio estático, sin framework.
   - Reveal al desplazar (IntersectionObserver)
   - Medición GA4 + píxel Meta (IDs PENDIENTES: no inventar
     ningún ID; cuando existan, sustituir las constantes)
   - Formulario de cotización: validación en línea, envío a
     Formspree, confirmación con folio en la misma página.
   ============================================================ */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- Video de fondo del héroe ----------
     El MP4 real (timelapse de la perforadora, 10 s) se sirve en
     27 fragmentos de 75 KB en /assets/video-chunks/ porque no puede
     vivir en el repo (sin binarios) ni subirse de una pieza al
     despliegue. Aquí se reensambla en un Blob y se reproduce en
     silencio en loop. Si algo falla, queda el póster de fondo. */
  var heroVideo = document.querySelector('video.hero-video[data-video-chunks]');
  if (heroVideo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var chunkCount = parseInt(heroVideo.getAttribute('data-video-chunks'), 10);
    var chunkUrls = [];
    for (var ci = 0; ci < chunkCount; ci++) {
      chunkUrls.push('/assets/video-chunks/v' + String(ci).padStart(3, '0') + '.bin');
    }
    function fetchChunk(u, tries) {
      return fetch(u).then(function (r) {
        if (!r.ok) throw new Error('chunk ' + u + ' ' + r.status);
        return r.arrayBuffer();
      }).catch(function (e) {
        if (tries <= 1) throw e;
        return new Promise(function (res) { setTimeout(res, 1500); })
          .then(function () { return fetchChunk(u, tries - 1); });
      });
    }
    Promise.all(chunkUrls.map(function (u) { return fetchChunk(u, 4); })).then(function (parts) {
      var blob = new Blob(parts, { type: 'video/mp4' });
      heroVideo.src = URL.createObjectURL(blob);
      var playPromise = heroVideo.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () {});
    }).catch(function () { /* queda el póster */ });
  }

  /* ---------- Medición: IDs PENDIENTES ---------- */
  /* PENDIENTE: crear la propiedad GA4 propia de Graent y
     sustituir "G-PENDIENTE" por el ID real (G-XXXXXXXXXX).
     PENDIENTE: crear el píxel Meta de Graent y sustituir
     "PENDIENTE" por el ID real. No inventar ningún ID. */
  var GA4_ID = 'G-PENDIENTE';
  var PIXEL_ID = 'PENDIENTE';

  var ga4Ready = false;
  var pixelReady = false;

  function loadScript(src, onload) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    if (onload) { s.onload = onload; }
    document.head.appendChild(s);
  }

  if (GA4_ID && GA4_ID !== 'G-PENDIENTE' && GA4_ID.indexOf('G-') === 0) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + GA4_ID);
    ga4Ready = true;
  }

  if (PIXEL_ID && PIXEL_ID !== 'PENDIENTE') {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) { return; }
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) { f._fbq = n; }
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    pixelReady = true;
  }

  /* track(): dispara el evento si la herramienta está
     configurada; si no, solo lo deja en consola (medición
     pendiente, no un error). */
  function track(eventName, params) {
    params = params || {};
    if (ga4Ready && typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
    if (pixelReady && typeof window.fbq === 'function') {
      if (eventName === 'form_submit' || eventName === 'generate_lead') {
        window.fbq('track', 'Lead', params);
      } else if (eventName === 'page_view') {
        window.fbq('track', 'ViewContent', params);
      }
    }
    if (!ga4Ready && !pixelReady && window.console) {
      console.info('[GRAENT medición pendiente] evento: ' + eventName, params);
    }
  }

  /* ---------- Reveal al desplazar ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Eventos de página y de contacto ---------- */
  var pageKind = document.body.getAttribute('data-page') || 'home';
  track('page_view', { page: pageKind });

  if (pageKind === 'servicio-pozos') { track('view_service_pozos'); }
  if (pageKind === 'caso-camaron') { track('view_case_camaron'); }

  document.querySelectorAll('[data-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      track(el.getAttribute('data-track'));
    });
  });

  /* ---------- Formulario de cotización ---------- */
  var form = document.getElementById('form-cotizacion');
  if (!form) { return; }

  var summary = document.getElementById('form-error-summary');
  var confirmation = document.getElementById('confirmacion');
  var submitBtn = form.querySelector('button[type="submit"]');
  var started = false;

  form.addEventListener('focusin', function () {
    if (!started) {
      started = true;
      track('form_start');
    }
  });

  function setInvalid(field, message) {
    field.classList.add('invalid');
    var err = field.querySelector('.error');
    if (err && message) { err.textContent = message; }
  }
  function clearInvalid(field) {
    field.classList.remove('invalid');
  }

  function validateField(field) {
    var input = field.querySelector('input, select, textarea');
    if (!input) { return true; }
    var value = (input.value || '').trim();
    clearInvalid(field);

    if (input.hasAttribute('required') && !value) {
      setInvalid(field, 'Este campo es obligatorio.');
      return false;
    }
    if (input.type === 'email' && value) {
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!emailOk) {
        setInvalid(field, 'Escribe tu correo completo, por ejemplo nombre@correo.com.');
        return false;
      }
    }
    if (input.type === 'tel' && value) {
      var digits = value.replace(/\D/g, '');
      if (digits.length < 7) {
        setInvalid(field, 'Escribe un teléfono válido, con lada si aplica.');
        return false;
      }
    }
    return true;
  }

  form.querySelectorAll('.field').forEach(function (field) {
    var input = field.querySelector('input, select, textarea');
    if (!input) { return; }
    /* Validación en línea al salir del campo (on blur),
       nunca al primer tecleo. */
    input.addEventListener('blur', function () { validateField(field); });
    input.addEventListener('input', function () {
      if (field.classList.contains('invalid')) { validateField(field); }
    });
  });

  function makeFolio() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var date = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return 'GRA-' + date + '-' + rand;
  }

  function showConfirmation(data) {
    var folio = makeFolio();
    var folioEl = document.getElementById('folio-numero');
    if (folioEl) { folioEl.textContent = folio; }
    var sumEl = document.getElementById('resumen-solicitud');
    if (sumEl) {
      sumEl.innerHTML = '';
      [['Nombre', data.nombre], ['Tipo de trabajo', data.tipo], ['Ubicación del predio', data.ubicacion], ['Teléfono / WhatsApp', data.telefono]].forEach(function (pair) {
        if (!pair[1]) { return; }
        var li = document.createElement('li');
        li.innerHTML = '<strong>' + pair[0] + ':</strong> ';
        li.appendChild(document.createTextNode(pair[1]));
        sumEl.appendChild(li);
      });
    }
    form.hidden = true;
    if (summary) { summary.classList.remove('show'); }
    if (confirmation) {
      confirmation.classList.add('show');
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'start' });
      confirmation.setAttribute('tabindex', '-1');
      confirmation.focus({ preventScroll: true });
    }
    track('form_submit', { tipo_trabajo: data.tipo || '', folio: folio });
    track('generate_lead', { tipo_trabajo: data.tipo || '', folio: folio });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fields = Array.prototype.slice.call(form.querySelectorAll('.field'));
    var firstInvalid = null;
    var allValid = true;
    fields.forEach(function (field) {
      if (!validateField(field)) {
        allValid = false;
        if (!firstInvalid) { firstInvalid = field; }
      }
    });
    if (!allValid) {
      if (summary) { summary.classList.add('show'); }
      if (firstInvalid) {
        var input = firstInvalid.querySelector('input, select, textarea');
        if (input) { input.focus(); }
      }
      return;
    }
    if (summary) { summary.classList.remove('show'); }

    var data = {
      nombre: form.nombre.value.trim(),
      telefono: form.telefono.value.trim(),
      correo: form.correo.value.trim(),
      tipo: form.tipo_trabajo.value,
      ubicacion: form.ubicacion.value.trim(),
      mensaje: form.mensaje.value.trim(),
      empresa: form.empresa ? form.empresa.value.trim() : '',
      datos_pozo: form.datos_pozo ? form.datos_pozo.value.trim() : ''
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando…';

    var action = form.getAttribute('action') || '';
    var endpointPending = action.indexOf('PENDIENTE') !== -1;

    function done() {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar solicitud de cotización';
      showConfirmation(data);
    }

    if (endpointPending) {
      /* PENDIENTE: el ID de Formspree aún no existe.
         Simulación local para poder probar el flujo completo;
         cuando se configure el ID real, el envío será real. */
      if (window.console) {
        console.warn('[GRAENT] Formspree PENDIENTE: envío simulado, no se envió nada. Configurar el ID real en el action del formulario.');
      }
      setTimeout(done, 600);
      return;
    }

    fetch(action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (resp) {
      if (!resp.ok) { throw new Error('Formspree respondió ' + resp.status); }
      done();
    }).catch(function (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar solicitud de cotización';
      if (summary) {
        summary.textContent = 'No se pudo enviar la solicitud. Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.';
        summary.classList.add('show');
      }
      if (window.console) { console.error('[GRAENT] Error al enviar el formulario:', err); }
    });
  });

  var resetBtn = document.getElementById('otra-solicitud');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      form.reset();
      form.hidden = false;
      if (confirmation) { confirmation.classList.remove('show'); }
      started = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
})();
