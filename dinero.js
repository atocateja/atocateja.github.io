/* A tocateja — cuentas, textos y dibujos del dinero.
   Sin nada de la página: se puede probar con Node (herramientas/comprobar.js). */
(function (raiz) {
  'use strict';

  var NBSP = ' ';

  /* ---------- Números en palabras (para los lectores de pantalla) ---------- */
  var UNIDADES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
    'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
    'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  var DECENAS = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
  var CENTENAS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  function hasta999(n) {
    if (n < 30) return UNIDADES[n];
    if (n < 100) return DECENAS[Math.floor(n / 10)] + (n % 10 ? ' y ' + UNIDADES[n % 10] : '');
    if (n === 100) return 'cien';
    return CENTENAS[Math.floor(n / 100)] + (n % 100 ? ' ' + hasta999(n % 100) : '');
  }
  // «uno» delante de un nombre masculino se queda en «un»: un euro, veintiún euros, treinta y un euros.
  function apocope(s) { return s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un'); }
  function numero(n) {
    if (n < 1000) return hasta999(n);
    var miles = Math.floor(n / 1000), resto = n % 1000;
    return (miles === 1 ? 'mil' : apocope(hasta999(miles)) + ' mil') + (resto ? ' ' + hasta999(resto) : '');
  }
  function cantidad(n, singular, plural) {
    return n === 1 ? 'un ' + singular : apocope(numero(n)) + ' ' + plural;
  }

  /* ---------- Formato de precios ---------- */
  // Euros: 300 → «3 €», 350 → «3,50 €», 50 → «0,50 €». El espacio antes de € no se parte.
  function formatoEuros(c) {
    var e = Math.floor(c / 100), k = c % 100;
    return (k === 0 ? String(e) : e + ',' + (k < 10 ? '0' : '') + k) + NBSP + '€';
  }
  function palabrasEuros(c) {
    var e = Math.floor(c / 100), k = c % 100;
    if (e === 0) return cantidad(k, 'céntimo', 'céntimos');
    if (k === 0) return cantidad(e, 'euro', 'euros');
    return cantidad(e, 'euro', 'euros') + ' con ' + cantidad(k, 'céntimo', 'céntimos');
  }
  function formatoPesetas(p) {
    var s = p >= 10000 ? String(p).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(p);
    return s + NBSP + (p === 1 ? 'peseta' : 'pesetas');
  }
  // «Peseta» es femenino: una peseta, veintiuna pesetas, quinientas pesetas.
  function palabrasPesetas(p) {
    if (p === 1) return 'una peseta';
    return numero(p).replace(/ientos/g, 'ientas').replace(/veintiún|veintiuno/g, 'veintiuna').replace(/\buno\b/g, 'una') + ' pesetas';
  }

  var FORMATOS = {
    euros: { formato: formatoEuros, palabras: palabrasEuros },
    pesetas: { formato: formatoPesetas, palabras: palabrasPesetas }
  };
  function formato(valor, sistema) { return FORMATOS[sistema || 'euros'].formato(valor); }
  function palabras(valor, sistema) { return FORMATOS[sistema || 'euros'].palabras(valor); }

  // «Moneda de 50 céntimos», «Moneda de 1 euro», «Billete de 20 euros».
  function nombrePieza(pieza, sistema) {
    var tipo = pieza.tipo === 'billete' ? 'Billete de ' : 'Moneda de ';
    var v = pieza.valor;
    if ((sistema || 'euros') === 'pesetas') return tipo + v + (v === 1 ? ' peseta' : ' pesetas');
    if (v >= 100) return tipo + (v / 100) + (v === 100 ? ' euro' : ' euros');
    return tipo + v + ' céntimos';
  }

  /* ---------- Ayuda: qué pieza poner o recoger ---------- */
  // Devuelve { accion: 'pagar' } si ya está justo,
  //   { accion: 'poner', valor } con la pieza más grande que cabe en lo que falta, o
  //   { accion: 'recoger', valor } con la pieza del mostrador más grande que no pasa de lo que sobra
  //   (si todas pasan, la más pequeña: luego se completa poniendo).
  function sugerencia(precio, mesa, valores) {
    var total = suma(mesa), dif = precio - total;
    if (dif === 0) return { accion: 'pagar' };
    if (dif > 0) {
      for (var i = 0; i < valores.length; i++) if (valores[i] <= dif) return { accion: 'poner', valor: valores[i] };
      return { accion: 'poner', valor: valores[valores.length - 1] };
    }
    var sobra = -dif, caben = mesa.filter(function (v) { return v <= sobra; });
    if (caben.length) return { accion: 'recoger', valor: Math.max.apply(null, caben) };
    return { accion: 'recoger', valor: Math.min.apply(null, mesa) };
  }
  function suma(lista) { return lista.reduce(function (a, b) { return a + b; }, 0); }

  /* ---------- Partida ---------- */
  // Qué nivel de precios toca en cada una de las cinco compras.
  var PLANES = {
    progresiva: [0, 0, 1, 1, 2],   // enteros, medio euro, céntimos
    enteros: [0, 0, 0, 0, 0],      // solo euros enteros
    medios: [0, 0, 1, 1, 1]        // hasta medio euro
  };
  function plan(dificultad) { return (PLANES[dificultad] || PLANES.progresiva).slice(); }

  // Elige una compra por cada nivel del plan, sin repetir producto. Si puede, evita los de la partida anterior.
  function elegirCompras(niveles, planNiveles, evitar, azar) {
    azar = azar || Math.random;
    evitar = evitar || [];
    var usados = {}, compras = [];
    planNiveles.forEach(function (n) {
      var libres = niveles[n].filter(function (c) { return !usados[c.id]; });
      var nuevos = libres.filter(function (c) { return evitar.indexOf(c.id) === -1; });
      var lista = nuevos.length ? nuevos : libres.length ? libres : niveles[n];
      var c = lista[Math.floor(azar() * lista.length)];
      usados[c.id] = true;
      compras.push({ id: c.id, texto: c.texto, precio: c.precio, nivel: n });
    });
    return compras;
  }

  /* ---------- Dibujos del dinero ---------- */
  var PX_POR_MM_MONEDA = 3.4;   // 2 € → 88 px
  var PX_POR_MM_BILLETE = 1.0;  // 20 € → 133 px (los billetes van más pequeños que en la realidad)

  var METALES = {
    oro: { cuerpo: '#d6ab3e', borde: '#9c7618', texto: '#3a2c0c' },
    plata: { cuerpo: '#cdd1d6', borde: '#878e95', texto: '#25282b' }
  };

  function circulo(r, relleno, borde, ancho) {
    return '<circle cx="50" cy="50" r="' + r + '" fill="' + relleno + '"' + (borde ? ' stroke="' + borde + '" stroke-width="' + (ancho || 2) + '"' : '') + '/>';
  }
  // Borde con siete muescas (la «flor española» de la moneda de 20 céntimos).
  function contornoMuescas(r) {
    var puntos = [];
    for (var g = 0; g < 360; g += 3) {
      var dist = 360;
      for (var k = 0; k < 7; k++) {
        var d = Math.abs(((g - (k * 360 / 7 - 90)) % 360 + 540) % 360 - 180);
        dist = Math.min(dist, d);
      }
      var rr = r - 4.2 * Math.max(0, 1 - dist / 9);
      var a = g * Math.PI / 180;
      puntos.push((50 + rr * Math.cos(a)).toFixed(2) + ' ' + (50 + rr * Math.sin(a)).toFixed(2));
    }
    return 'M' + puntos.join(' L') + ' Z';
  }

  function svgMoneda(pieza, sistema, escala) {
    var d = Math.round(pieza.diametro * PX_POR_MM_MONEDA * (escala || 1));
    var oro = METALES.oro, plata = METALES.plata, cuerpo = '', tinta = oro.texto, v = pieza.valor;
    switch (pieza.metal) {
      case 'bimetal-plata-fuera':
        cuerpo = circulo(48, plata.cuerpo, plata.borde) +
          '<circle cx="50" cy="50" r="46.4" fill="none" stroke="' + plata.borde + '" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="1.2 1.7"/>' +
          circulo(32, oro.cuerpo, oro.borde);
        break;
      case 'bimetal-oro-fuera':
        cuerpo = circulo(48, oro.cuerpo, oro.borde) + circulo(32, plata.cuerpo, plata.borde);
        tinta = plata.texto;
        break;
      case 'oro-muescas':
        cuerpo = '<path d="' + contornoMuescas(48) + '" fill="' + oro.cuerpo + '" stroke="' + oro.borde + '" stroke-width="2"/>' +
          '<circle cx="50" cy="50" r="38" fill="none" stroke="' + oro.borde + '" stroke-opacity=".45" stroke-width="1.5"/>';
        break;
      case 'oro-agujero':
        cuerpo = '<path d="M50 2 A48 48 0 1 1 49.99 2 Z M50 39 A11 11 0 1 0 50.01 39 Z" fill-rule="evenodd" fill="' + oro.cuerpo + '" stroke="' + oro.borde + '" stroke-width="2"/>';
        break;
      case 'plata':
        cuerpo = circulo(48, plata.cuerpo, plata.borde) + '<circle cx="50" cy="50" r="40" fill="none" stroke="' + plata.borde + '" stroke-opacity=".45" stroke-width="1.5"/>';
        tinta = plata.texto;
        break;
      default:
        cuerpo = circulo(48, oro.cuerpo, oro.borde) + '<circle cx="50" cy="50" r="40" fill="none" stroke="' + oro.borde + '" stroke-opacity=".45" stroke-width="1.5"/>';
    }
    var brillo = '<path d="M20 34 A33 33 0 0 1 40 17" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var texto;
    var fuente = ' font-family="Atkinson Hyperlegible, system-ui, sans-serif" font-weight="700" text-anchor="middle" fill="' + tinta + '"';
    if ((sistema || 'euros') === 'euros' && v >= 100) {
      texto = '<text x="50" y="61"' + fuente + ' font-size="32">' + (v / 100) + '<tspan font-size="22" dx="3">€</tspan></text>';
    } else {
      var grande = pieza.metal === 'oro-agujero' ? 26 : 36;
      var y = pieza.metal === 'oro-agujero' ? 33 : 57;
      texto = '<text x="50" y="' + y + '"' + fuente + ' font-size="' + grande + '">' + v + '</text>' +
        '<text x="50" y="' + (pieza.metal === 'oro-agujero' ? 82 : 75) + '"' + fuente + ' font-size="14" letter-spacing=".5">' + ((sistema || 'euros') === 'euros' ? 'CENT' : 'PTS') + '</text>';
    }
    return '<svg class="pieza-svg" viewBox="0 0 100 100" width="' + d + '" height="' + d + '" aria-hidden="true" focusable="false">' + cuerpo + brillo + texto + '</svg>';
  }

  function onda(w, y, amp, fase) {
    var s = 'M0 ' + y;
    for (var x = 0; x <= w; x += 4) s += ' L' + x + ' ' + (y + amp * Math.sin((x + fase) / 7)).toFixed(2);
    return s;
  }

  function svgBillete(pieza, sistema, escala) {
    var W = pieza.ancho, H = pieza.alto, c = pieza.color, o = pieza.oscuro;
    var ancho = Math.round(W * PX_POR_MM_BILLETE * (escala || 1)), alto = Math.round(H * PX_POR_MM_BILLETE * (escala || 1));
    var cifra = (sistema || 'euros') === 'euros' ? pieza.valor / 100 : pieza.valor;
    var unidad = (sistema || 'euros') === 'euros' ? 'EURO' : 'PESETAS';
    var fuente = ' font-family="Atkinson Hyperlegible, system-ui, sans-serif" font-weight="700"';
    var ondas = '';
    for (var i = 0; i < 5; i++) ondas += '<path d="' + onda(W, H * 0.2 + i * H * 0.15, 2.2, i * 9) + '" stroke="#fff" stroke-opacity=".18" stroke-width=".9" fill="none"/>';
    var cx = W * 0.76, cy = H * 0.5, r = H * 0.3;
    return '<svg class="pieza-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + ancho + '" height="' + alto + '" aria-hidden="true" focusable="false">' +
      '<rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="3.5" fill="' + c + '" stroke="' + o + '" stroke-width="1"/>' +
      '<rect x="0.5" y="0.5" width="' + (W * 0.17) + '" height="' + (H - 1) + '" rx="3.5" fill="' + o + '" opacity=".45"/>' +
      ondas +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" fill-opacity=".16"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 3.5) + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>' +
      '<text x="' + cx + '" y="' + (cy + r * 0.42) + '" text-anchor="middle"' + fuente + ' font-size="' + (r * 1.15) + '" fill="#fff" fill-opacity=".6">' + ((sistema || 'euros') === 'euros' ? '€' : 'P') + '</text>' +
      '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="2" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1"/>' +
      '<text x="' + (W * 0.1) + '" y="' + (H * 0.6) + '"' + fuente + ' font-size="' + (H * 0.5) + '" fill="#fff" stroke="' + o + '" stroke-width="1.4" paint-order="stroke">' + cifra + '</text>' +
      '<text x="' + (W * 0.1) + '" y="' + (H * 0.84) + '"' + fuente + ' font-size="' + (H * 0.14) + '" letter-spacing="1.5" fill="#fff">' + unidad + '</text>' +
      '<text x="' + (W - 8) + '" y="' + (H - 8) + '" text-anchor="end"' + fuente + ' font-size="' + (H * 0.14) + '" fill="#fff" fill-opacity=".85">' + cifra + '</text>' +
      '</svg>';
  }

  function svgPieza(pieza, sistema, escala) {
    return pieza.tipo === 'billete' ? svgBillete(pieza, sistema, escala) : svgMoneda(pieza, sistema, escala);
  }

  var dinero = {
    formato: formato,
    palabras: palabras,
    nombrePieza: nombrePieza,
    sugerencia: sugerencia,
    suma: suma,
    plan: plan,
    PLANES: PLANES,
    elegirCompras: elegirCompras,
    svgPieza: svgPieza
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = dinero;
  else raiz.ATOCATEJA_DINERO = dinero;
})(this);
