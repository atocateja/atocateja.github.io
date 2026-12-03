/* A tocateja — pagar en el mercado */
(function () {
  'use strict';

  var D = window.ATOCATEJA_DINERO;
  var CATALOGO = window.ATOCATEJA_PRODUCTOS;
  var SISTEMAS = window.ATOCATEJA_MONEDAS.SISTEMAS;

  var CLAVE_AJUSTES = 'atocateja-ajustes';
  var CLAVE_ULTIMA = 'atocateja-ultima';
  var PAUSA_ACIERTO = 1900;          // ms que se lee el «¡Justo!» antes de la compra siguiente
  var INTENTOS_PARA_AYUDA = 2;       // fallos en la misma compra antes de marcar una pieza

  // Ajustes guardados en el dispositivo. `dificultad` y `moneda` quedan listos para el futuro menú de cuidadores:
  //   dificultad: 'progresiva' | 'enteros' | 'medios'  (ver D.PLANES)
  //   moneda:     'euros' | 'pesetas'                  (pesetas aún no disponible)
  var AJUSTES_INICIALES = { sonido: false, dificultad: 'progresiva', moneda: 'euros', ayuda: true };

  var ACIERTOS = [
    '¡Justo! Muchas gracias.',
    '¡Perfecto, cuentas claras!',
    '¡Exacto! Que lo disfrute.',
    '¡Muy bien! Aquí tiene su compra.',
    '¡Justo lo que era! Gracias.'
  ];

  var reducirMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var puedeAnimar = !reducirMovimiento && typeof Element !== 'undefined' && 'animate' in Element.prototype;

  /* ---------- Almacenamiento ---------- */
  function leer(clave, porDefecto) {
    try { var v = localStorage.getItem(clave); return v ? JSON.parse(v) : porDefecto; } catch (e) { return porDefecto; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ }
  }
  var ajustes = Object.assign({}, AJUSTES_INICIALES, leer(CLAVE_AJUSTES, {}));

  /* ---------- Utilidades ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function minuscula(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  var sistema = SISTEMAS[ajustes.moneda] && SISTEMAS[ajustes.moneda].disponible ? SISTEMAS[ajustes.moneda] : SISTEMAS.euros;
  var PIEZAS = sistema.piezas;
  var VALORES = PIEZAS.map(function (p) { return p.valor; });
  function pieza(valor) { for (var i = 0; i < PIEZAS.length; i++) if (PIEZAS[i].valor === valor) return PIEZAS[i]; }
  function fmt(v) { return D.formato(v, sistema.id); }

  /* ---------- Sonido opcional: un «clinc» suave ---------- */
  var audio = null;
  function clinc() {
    if (!ajustes.sonido) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var t = audio.currentTime;
      [[2637, 0.05], [3951, 0.025], [5274, 0.012]].forEach(function (p) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine';
        o.frequency.value = p[0];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(p[1], t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        o.connect(g); g.connect(audio.destination);
        o.start(t); o.stop(t + 0.35);
      });
    } catch (e) { /* sin sonido */ }
  }

  /* ---------- Estado ---------- */
  var partida = null;
  var mesa = [];            // [{ valor, el }] en el orden en que se ven (de mayor a menor)
  var ayudaActiva = false;
  var bloqueado = false;
  var ultimoAcierto = -1;

  /* ---------- Pantallas ---------- */
  function mostrar(id) {
    ['pantalla-inicio', 'pantalla-juego', 'pantalla-fin'].forEach(function (p) { $(p).hidden = p !== id; });
    window.scrollTo(0, 0);
  }

  /* ---------- Monedero ---------- */
  function montarMonedero() {
    var billetes = '', monedas = '';
    PIEZAS.forEach(function (p) {
      var html = '<button type="button" class="pieza" data-valor="' + p.valor + '" aria-label="' + D.nombrePieza(p, sistema.id) + '">' +
        D.svgPieza(p, sistema.id, 1) + '</button>';
      if (p.tipo === 'billete') billetes += html; else monedas += html;
    });
    $('billetes').innerHTML = billetes;
    $('monedas').innerHTML = monedas;
  }

  /* ---------- Partida ---------- */
  function nuevaPartida() {
    var plan = D.plan(ajustes.dificultad);
    partida = {
      compras: D.elegirCompras(CATALOGO.NIVELES, plan, leer(CLAVE_ULTIMA, [])),
      ronda: 0
    };
    bloqueado = false;
    mostrar('pantalla-juego');
    mostrarCompra();
    $('frase').focus({ preventScroll: true });
  }

  function compraActual() { return partida.compras[partida.ronda]; }

  function mostrarCompra() {
    var c = compraActual();
    $('producto').innerHTML = '<svg viewBox="0 0 120 90" aria-hidden="true" focusable="false">' + CATALOGO.DIBUJOS[c.id] + '</svg>';
    $('frase').textContent = 'Por ' + c.texto + ', son…';
    $('precio').textContent = fmt(c.precio);
    $('anuncio').textContent = 'Compra ' + (partida.ronda + 1) + ' de ' + partida.compras.length + '. Por ' + c.texto + ', son ' + D.palabras(c.precio, sistema.id) + '.';

    var puesto = $('puesto');
    puesto.classList.remove('entra');
    void puesto.offsetWidth;
    puesto.classList.add('entra');

    vaciarMesa(false);
    ayudaActiva = false;
    partida.intentos = 0;
    $('mostrador').classList.remove('cobrado');
    aviso('', '');
    pintarPuntos();
    actualizar();
  }

  function pintarPuntos() {
    var n = partida.compras.length, r = partida.ronda;
    $('puntos').setAttribute('aria-label', 'Compra ' + Math.min(r + 1, n) + ' de ' + n);
    $('puntos').innerHTML = partida.compras.map(function (_, i) {
      var cl = i < r ? 'hecha' : i === r ? 'ahora' : '';
      return '<li class="' + cl + '" aria-hidden="true"></li>';
    }).join('');
  }

  /* ---------- Mostrador ---------- */
  function total() { return D.suma(mesa.map(function (m) { return m.valor; })); }

  function rectos() {
    return mesa.map(function (m) { return { el: m.el, r: m.el.getBoundingClientRect() }; });
  }
  // Las piezas que se mueven de sitio al entrar o salir otra se deslizan en vez de saltar.
  function deslizar(antes) {
    if (!puedeAnimar) return;
    antes.forEach(function (a) {
      if (!a.el.isConnected) return;
      var r = a.el.getBoundingClientRect(), dx = a.r.left - r.left, dy = a.r.top - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      a.el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
        { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' });
    });
  }

  function ponerPieza(valor, origen) {
    var p = pieza(valor);
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'pieza-mesa';
    el.dataset.valor = valor;
    el.setAttribute('aria-label', 'Recoger ' + minuscula(D.nombrePieza(p, sistema.id)));
    el.innerHTML = D.svgPieza(p, sistema.id, p.tipo === 'billete' ? 0.78 : 0.76);

    // Se coloca ordenado: billetes primero, luego monedas de mayor a menor.
    var antes = rectos(), pos = mesa.length;
    for (var i = 0; i < mesa.length; i++) if (mesa[i].valor < valor) { pos = i; break; }
    if (pos < mesa.length) $('mesa').insertBefore(el, mesa[pos].el); else $('mesa').appendChild(el);
    mesa.splice(pos, 0, { valor: valor, el: el });
    $('mesa-vacia').hidden = true;

    deslizar(antes);
    if (puedeAnimar && origen) {
      // Cae desde el monedero hasta su sitio en el mostrador.
      var de = (origen.querySelector('svg') || origen).getBoundingClientRect(), a = el.getBoundingClientRect();
      var dx = (de.left + de.width / 2) - (a.left + a.width / 2);
      var dy = (de.top + de.height / 2) - (a.top + a.height / 2);
      var s = a.width ? de.width / a.width : 1;
      el.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', opacity: 0.9 },
        { transform: 'translate(0,-6px) scale(1.02)', opacity: 1, offset: 0.82 },
        { transform: 'none', opacity: 1 }
      ], { duration: 460, easing: 'cubic-bezier(.3,.6,.35,1)' });
    }
    if (p.tipo === 'moneda') clinc();
    cambioEnMesa();
  }

  function recogerPieza(el) {
    var i = -1;
    for (var k = 0; k < mesa.length; k++) if (mesa[k].el === el) { i = k; break; }
    if (i < 0) return;
    var teniaFoco = document.activeElement === el;
    var siguiente = (mesa[i + 1] || mesa[i - 1] || {}).el;

    mesa.splice(i, 1);
    el.disabled = true;
    el.style.pointerEvents = 'none';
    if (teniaFoco) (siguiente || $('mesa')).focus();

    var quitar = function () {
      var antes = rectos();
      el.remove();
      deslizar(antes);
      if (!mesa.length) $('mesa-vacia').hidden = false;
    };
    if (puedeAnimar) {
      el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(14px) scale(.9)' }], { duration: 170, easing: 'ease-in' }).onfinish = quitar;
    } else quitar();
    cambioEnMesa();
  }

  function vaciarMesa(conAviso) {
    mesa.forEach(function (m) { m.el.remove(); });
    mesa = [];
    $('mesa-vacia').hidden = false;
    if (conAviso) cambioEnMesa();
  }

  function cambioEnMesa() {
    if (!$('aviso').classList.contains('bien')) aviso('', '');
    actualizar();
  }

  function actualizar() {
    $('total-cifra').textContent = fmt(total());
    actualizarAyuda();
  }

  /* ---------- Ayuda tras dos intentos ---------- */
  function actualizarAyuda() {
    Array.prototype.forEach.call(document.querySelectorAll('.sugerida'), function (e) { e.classList.remove('sugerida'); });
    if (!ayudaActiva || bloqueado || !ajustes.ayuda) return;
    var s = D.sugerencia(compraActual().precio, mesa.map(function (m) { return m.valor; }), VALORES);
    if (s.accion === 'pagar') $('btn-pagar').classList.add('sugerida');
    else if (s.accion === 'poner') {
      var b = document.querySelector('.pieza[data-valor="' + s.valor + '"]');
      if (b) b.classList.add('sugerida');
    } else {
      for (var i = 0; i < mesa.length; i++) if (mesa[i].valor === s.valor) { mesa[i].el.classList.add('sugerida'); break; }
    }
  }

  /* ---------- Pagar ---------- */
  function aviso(texto, clase) {
    var a = $('aviso');
    a.textContent = texto;
    a.className = 'aviso' + (clase ? ' ' + clase : '');
  }
  function verAviso() {
    var a = $('aviso'), r = a.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) a.scrollIntoView({ block: 'nearest', behavior: reducirMovimiento ? 'auto' : 'smooth' });
  }

  function pagar() {
    if (bloqueado) return;
    var precio = compraActual().precio, t = total();
    if (t === 0) { aviso('Primero deje el dinero en el mostrador.', 'casi'); verAviso(); return; }
    if (t === precio) return acierto();

    partida.intentos++;
    if (partida.intentos >= INTENTOS_PARA_AYUDA && ajustes.ayuda) ayudaActiva = true;
    var texto = t < precio
      ? 'Falta un poco: son ' + fmt(precio) + ' y ha puesto ' + fmt(t) + '.'
      : 'Le sobra ' + fmt(t - precio) + '. Recoja algo para pagar justo.';
    if (ayudaActiva) texto += t < precio ? ' Le marco lo que puede añadir.' : ' Le marco lo que puede recoger.';
    aviso(texto, 'casi');
    actualizarAyuda();
    verAviso();
  }

  function acierto() {
    bloqueado = true;
    actualizarAyuda();
    var n;
    do { n = Math.floor(Math.random() * ACIERTOS.length); } while (n === ultimoAcierto && ACIERTOS.length > 1);
    ultimoAcierto = n;
    aviso(ACIERTOS[n], 'bien');
    verAviso();
    $('mostrador').classList.add('cobrado');
    var puntos = $('puntos').children[partida.ronda];
    if (puntos) puntos.className = 'hecha';

    setTimeout(function () {
      partida.ronda++;
      bloqueado = false;
      if (partida.ronda >= partida.compras.length) return fin();
      mostrarCompra();
      var r = $('puesto').getBoundingClientRect();
      if (r.top < 0) $('puesto').scrollIntoView({ block: 'start', behavior: reducirMovimiento ? 'auto' : 'smooth' });
    }, PAUSA_ACIERTO);
  }

  /* ---------- Final ---------- */
  function fin() {
    guardar(CLAVE_ULTIMA, partida.compras.map(function (c) { return c.id; }));
    vaciarMesa(false);
    $('cesta').innerHTML = partida.compras.map(function (c) {
      return '<li><svg viewBox="0 0 120 90" aria-hidden="true" focusable="false">' + CATALOGO.DIBUJOS[c.id] + '</svg>' +
        mayuscula(c.texto) + '<b>' + fmt(c.precio) + '</b></li>';
    }).join('');
    mostrar('pantalla-fin');
    $('titulo-fin').focus({ preventScroll: true });
  }

  /* ---------- Sonido (ajuste en la portada) ---------- */
  function pintarSonido() {
    $('btn-sonido').setAttribute('aria-pressed', ajustes.sonido ? 'true' : 'false');
    $('estado-sonido').textContent = ajustes.sonido ? 'sí' : 'no';
  }

  /* ---------- Eventos ---------- */
  function alPulsarMonedero(e) {
    var b = e.target.closest('.pieza');
    if (!b || bloqueado) return;
    ponerPieza(+b.dataset.valor, b);
  }
  $('billetes').addEventListener('click', alPulsarMonedero);
  $('monedas').addEventListener('click', alPulsarMonedero);
  $('mesa').addEventListener('click', function (e) {
    var b = e.target.closest('.pieza-mesa');
    if (!b || bloqueado) return;
    recogerPieza(b);
  });
  $('btn-recoger').addEventListener('click', function () {
    if (bloqueado || !mesa.length) return;
    vaciarMesa(true);
  });
  $('btn-pagar').addEventListener('click', pagar);
  $('btn-empezar').addEventListener('click', nuevaPartida);
  $('btn-otra').addEventListener('click', nuevaPartida);
  $('btn-inicio').addEventListener('click', function () { mostrar('pantalla-inicio'); $('titulo-app').focus({ preventScroll: true }); });
  $('btn-volver').addEventListener('click', function () { mostrar('pantalla-inicio'); $('titulo-app').focus({ preventScroll: true }); });
  $('btn-sonido').addEventListener('click', function () {
    ajustes.sonido = !ajustes.sonido;
    guardar(CLAVE_AJUSTES, ajustes);
    pintarSonido();
    clinc();
  });

  montarMonedero();
  pintarSonido();

  /* ---------- Funcionar sin conexión ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
