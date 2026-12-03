/* A tocateja — catálogo de productos del mercado.

   Cada nivel es una lista de compras: { id, texto, precio }.
   - id:     nombre del dibujo (ver DIBUJOS más abajo). Dentro de una partida no se repite el mismo id.
   - texto:  lo que dice la tendera después de «Por …». En minúscula y sin punto.
   - precio: en céntimos de euro (350 = 3,50 €). Siempre múltiplo de 10: no hay monedas de 1, 2 ni 5 céntimos.

   Nivel 0: euros enteros.  Nivel 1: con medio euro.  Nivel 2: con céntimos sueltos.
   (Para el futuro modo pesetas se podrá añadir a cada compra un campo `pesetas`.)

   Los dibujos son SVG planos con viewBox 0 0 120 90 y una sombra suave en el suelo. */
(function (raiz) {
  'use strict';

  /* ---------- Piezas de dibujo comunes ---------- */
  function sombra(rx, cy) {
    return '<ellipse cx="60" cy="' + (cy || 82) + '" rx="' + rx + '" ry="5" fill="#000" opacity=".14"/>';
  }
  // Fruta redonda: base oscura, cuerpo un poco desplazado (da volumen) y un brillo.
  function redonda(x, y, r, color, oscuro, brillo) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + oscuro + '"/>' +
      '<circle cx="' + (x - r * 0.08) + '" cy="' + (y - r * 0.08) + '" r="' + (r * 0.9) + '" fill="' + color + '"/>' +
      '<ellipse cx="' + (x - r * 0.38) + '" cy="' + (y - r * 0.4) + '" rx="' + (r * 0.24) + '" ry="' + (r * 0.14) + '" fill="' + brillo + '" opacity=".75" transform="rotate(-35 ' + (x - r * 0.38) + ' ' + (y - r * 0.4) + ')"/>';
  }
  function hoja(x, y, giro, largo, color) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + largo + '" ry="' + (largo * 0.42) + '" fill="' + color + '" transform="rotate(' + giro + ' ' + x + ' ' + y + ')"/>';
  }
  function mapa(lista, fn) { return lista.map(fn).join(''); }

  /* ---------- Dibujos ---------- */
  var DIBUJOS = {
    huevos:
      sombra(50, 80) +
      '<path d="M12 38 L17 14 H103 L108 38 Z" fill="#b8a684"/>' +
      '<path d="M17 14 H103" stroke="#a6936f" stroke-width="2"/>' +
      mapa([0, 1, 2, 3, 4, 5], function (i) {
        var x = 21 + i * 15.6;
        return '<ellipse cx="' + x + '" cy="45" rx="7.4" ry="9.6" fill="#e2cca6"/>' +
          '<ellipse cx="' + (x - 0.8) + '" cy="44.2" rx="6.6" ry="8.8" fill="#f5e8cf"/>' +
          '<ellipse cx="' + (x - 2.6) + '" cy="40.5" rx="1.8" ry="2.6" fill="#fffaf0" opacity=".8"/>';
      }) +
      '<path d="M10 49 H110 L106 78 H14 Z" fill="#cdbb96"/>' +
      mapa([0, 1, 2, 3, 4, 5], function (i) {
        var x = 21 + i * 15.6;
        return '<path d="M' + (x - 7.8) + ' 49 Q' + x + ' 57 ' + (x + 7.8) + ' 49" fill="#bca985"/>';
      }) +
      '<path d="M13 64 H107" stroke="#b29f7a" stroke-width="2"/>',

    naranjas:
      sombra(46) +
      mapa([[32, 64], [60, 65], [88, 64], [46, 43], [74, 43], [60, 22]], function (p) {
        return redonda(p[0], p[1], 14.5, '#ec8a24', '#c9650f', '#ffc77a') +
          '<circle cx="' + (p[0] + 3) + '" cy="' + (p[1] + 2) + '" r=".9" fill="#c9650f"/>';
      }) +
      hoja(68, 8, -20, 7, '#4f8a3c') +
      '<path d="M60 9 L62 12" stroke="#5a3f1e" stroke-width="2" stroke-linecap="round"/>',

    queso:
      sombra(48, 80) +
      '<path d="M100 44 L110 34 L110 63 L100 74 Z" fill="#7d5a2c"/>' +
      '<path d="M101.5 48 L108.5 41 M101.5 54 L108.5 47 M101.5 60 L108.5 53 M101.5 66 L108.5 59 M101.5 72 L108.5 65" stroke="#5c4019" stroke-width="1.6"/>' +
      '<path d="M14 50 L100 44 L110 34 Z" fill="#c49c4b"/>' +
      '<path d="M14 50 L100 44 L100 74 L14 72 Z" fill="#f0d892"/>' +
      '<path d="M95 44.4 L100 44 L100 74 L95 73.9 Z" fill="#a98540"/>' +
      '<ellipse cx="40" cy="62" rx="2.6" ry="1.8" fill="#d9bd6c"/>' +
      '<ellipse cx="62" cy="56" rx="2" ry="1.4" fill="#d9bd6c"/>' +
      '<ellipse cx="78" cy="65" rx="2.8" ry="1.9" fill="#d9bd6c"/>' +
      '<ellipse cx="56" cy="67" rx="1.6" ry="1.1" fill="#d9bd6c"/>',

    melon:
      sombra(48, 81) +
      '<ellipse cx="60" cy="52" rx="48" ry="27" fill="#466223"/>' +
      '<ellipse cx="58.5" cy="50.5" rx="45.5" ry="24.8" fill="#6c8d36"/>' +
      mapa([-2, -1, 0, 1, 2], function (i) {
        return '<path d="M' + (59 + i * 16) + ' 27 Q' + (53 + i * 18) + ' 50 ' + (59 + i * 15) + ' 74" stroke="#45611f" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-dasharray="9 5"/>';
      }) +
      mapa([[34, 44], [50, 58], [70, 40], [84, 56], [44, 33], [92, 42], [62, 66]], function (p) {
        return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.4" ry="1.4" fill="#b6c66a" opacity=".8"/>';
      }) +
      '<ellipse cx="42" cy="36" rx="15" ry="4.5" fill="#fff" opacity=".16" transform="rotate(-10 42 36)"/>' +
      '<path d="M106 50 L114 46" stroke="#6b5a2a" stroke-width="3.5" stroke-linecap="round"/>',

    aceite:
      sombra(24, 83) +
      '<path d="M42 80 V45 Q42 37 50 33 L54 31 V18 H66 V31 L70 33 Q78 37 78 45 V80 Q78 83 75 83 H45 Q42 83 42 80 Z" fill="#a69d2c"/>' +
      '<path d="M70 34 Q77 38 77 45 V80 Q77 82 75 82 H70 Z" fill="#878020"/>' +
      '<rect x="46" y="38" width="3.4" height="40" rx="1.7" fill="#fff" opacity=".35"/>' +
      '<rect x="52" y="7" width="16" height="11" rx="2" fill="#2f4628"/>' +
      '<rect x="53" y="17" width="14" height="3" fill="#d9ae3c"/>' +
      '<rect x="46" y="50" width="28" height="23" rx="2" fill="#f6efd9"/>' +
      '<path d="M51 68 Q60 60 69 55" stroke="#4a6b2a" stroke-width="1.6" fill="none"/>' +
      hoja(56, 61.5, -40, 4.4, '#4a6b2a') + hoja(64, 56, -35, 4, '#5c7f33') +
      '<ellipse cx="61" cy="65" rx="2.6" ry="3.2" fill="#3d4a1e"/>',

    flores:
      sombra(22, 85) +
      '<path d="M60 62 Q34 46 26 30 Q46 34 60 56 Z" fill="#4c7f3a"/>' +
      '<path d="M60 62 Q86 46 94 30 Q74 34 60 56 Z" fill="#3f6f30"/>' +
      mapa([[42, 34, '#c8455a', '#9e2f42'], [78, 34, '#c8455a', '#9e2f42'], [60, 24, '#e6a0b0', '#c47386'],
            [50, 47, '#f0cf68', '#cfa83c'], [70, 47, '#e6a0b0', '#c47386']], function (f) {
        var x = f[0], y = f[1], s = '<circle cx="' + x + '" cy="' + y + '" r="10.5" fill="' + f[3] + '"/>';
        for (var a = 0; a < 360; a += 45) {
          s += '<circle cx="' + (x + 5.6 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (y + 5.6 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="4.6" fill="' + f[2] + '"/>';
        }
        return s + '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="' + f[3] + '"/>';
      }) +
      '<path d="M34 52 L86 52 L64 86 L56 86 Z" fill="#d1b083"/>' +
      '<path d="M34 52 L86 52 L60 62 Z" fill="#e5cba2"/>' +
      '<path d="M50 74 H70" stroke="#8a2f45" stroke-width="3.5"/>',

    garbanzos:
      sombra(42, 82) +
      '<path d="M28 80 Q19 60 30 42 Q60 34 90 42 Q101 60 92 80 Q60 86 28 80 Z" fill="#b48d55"/>' +
      '<path d="M36 58 Q60 63 84 58 M33 70 Q60 75 87 70" stroke="#9c7743" stroke-width="1.6" fill="none"/>' +
      '<path d="M33 41 Q60 18 87 41 Z" fill="#d8b77c"/>' +
      mapa([[42, 38], [49, 34], [56, 31], [64, 31], [71, 34], [78, 38], [46, 40], [53, 37], [60, 35], [67, 37], [74, 40], [57, 27], [64, 26], [52, 30], [69, 29], [60, 22]], function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" fill="#e8cb92" stroke="#c29a5a" stroke-width="1"/>';
      }) +
      '<path d="M29 41 Q60 50 91 41 Q93 47 89 50 Q60 58 31 50 Q27 47 29 41 Z" fill="#c9a66d"/>' +
      mapa([[100, 80], [106, 78], [18, 80]], function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.4" fill="#e8cb92" stroke="#c29a5a" stroke-width="1"/>';
      }),

    chorizo:
      sombra(40, 84) +
      '<path d="M30 24 Q60 8 90 24" stroke="#d8ccb0" stroke-width="2.2" fill="none"/>' +
      '<path d="M31 28 Q24 77 60 77 Q96 77 89 28" stroke="#7d241b" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<path d="M31 28 Q24 77 60 77 Q96 77 89 28" stroke="#9b3326" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<path d="M27 38 Q24 70 56 72" stroke="#c8594a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>' +
      mapa([[29, 48], [38, 68], [60, 77], [82, 68], [91, 48]], function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.2" fill="#f3e2cf" opacity=".9"/>' +
          '<circle cx="' + (p[0] + 4) + '" cy="' + (p[1] - 3) + '" r=".9" fill="#f3e2cf" opacity=".8"/>';
      }) +
      '<path d="M22 55 L37 57 M47 66 L45 82 M73 66 L75 82 M98 55 L83 57" stroke="#e7dcc2" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M24 27 L38 27 M82 27 L96 27" stroke="#e7dcc2" stroke-width="3" stroke-linecap="round"/>',

    hogaza:
      sombra(46, 80) +
      '<path d="M14 66 Q14 30 60 28 Q106 30 106 66 Q106 76 96 76 H24 Q14 76 14 66 Z" fill="#a4652b"/>' +
      '<path d="M17 63 Q18 33 60 31 Q102 33 103 63 Q103 71 94 71 H26 Q17 71 17 63 Z" fill="#c88a45"/>' +
      '<path d="M36 42 Q46 50 44 63 M58 38 Q66 50 63 66 M80 42 Q86 50 82 62" stroke="#f0d3a0" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      mapa([[30, 44], [50, 36], [72, 37], [92, 48], [40, 56], [70, 54]], function (p) {
        return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="3" ry="1.4" fill="#fff" opacity=".35"/>';
      }),

    pan:
      sombra(50, 78) +
      '<g transform="rotate(-12 60 52)">' +
      '<rect x="6" y="40" width="108" height="26" rx="13" fill="#b4732d"/>' +
      '<rect x="8" y="40" width="104" height="22" rx="11" fill="#d69a52"/>' +
      mapa([0, 1, 2, 3], function (i) {
        return '<path d="M' + (25 + i * 21) + ' 57 q6 -8 15 -12" stroke="#f1d39b" stroke-width="4" fill="none" stroke-linecap="round"/>';
      }) +
      '</g>',

    tomates:
      sombra(46) +
      mapa([[34, 62], [60, 64], [86, 62], [47, 40], [73, 40]], function (p) {
        var x = p[0], y = p[1], s = redonda(x, y, 15, '#d23b2d', '#a8291f', '#ff9a86'), cy = y - 13;
        for (var a = 0; a < 360; a += 72) {
          var hx = x + 3.6 * Math.cos(a * Math.PI / 180), hy = cy + 1.8 * Math.sin(a * Math.PI / 180);
          s += hoja(+hx.toFixed(1), +hy.toFixed(1), a, 4.4, '#3f7a2e');
        }
        return s + '<path d="M' + x + ' ' + cy + ' l1 -5" stroke="#3f7a2e" stroke-width="2.2" stroke-linecap="round"/>';
      }),

    pimientos:
      sombra(46) +
      mapa([[60, 42, '#e9b92c', '#c29420'], [37, 57, '#c9302a', '#9d2420'], [83, 57, '#3f8a35', '#2e6a27']], function (p) {
        var x = p[0], y = p[1];
        return '<path d="M' + (x - 16) + ' ' + (y - 13) + ' Q' + (x - 19) + ' ' + (y + 14) + ' ' + (x - 10) + ' ' + (y + 21) +
          ' Q' + (x - 5) + ' ' + (y + 16) + ' ' + x + ' ' + (y + 22) + ' Q' + (x + 5) + ' ' + (y + 16) + ' ' + (x + 10) + ' ' + (y + 21) +
          ' Q' + (x + 19) + ' ' + (y + 14) + ' ' + (x + 16) + ' ' + (y - 13) + ' Q' + x + ' ' + (y - 23) + ' ' + (x - 16) + ' ' + (y - 13) + ' Z" fill="' + p[2] + '"/>' +
          '<path d="M' + (x - 4) + ' ' + (y - 12) + ' Q' + (x - 7) + ' ' + (y + 5) + ' ' + (x - 1) + ' ' + (y + 19) + '" stroke="' + p[3] + '" stroke-width="2.4" fill="none"/>' +
          '<path d="M' + (x - 11) + ' ' + (y - 8) + ' Q' + (x - 13) + ' ' + (y + 2) + ' ' + (x - 10) + ' ' + (y + 10) + '" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>' +
          '<ellipse cx="' + x + '" cy="' + (y - 16) + '" rx="7" ry="3" fill="#3c6b2a"/>' +
          '<path d="M' + x + ' ' + (y - 17) + ' q1 -7 6 -9" stroke="#3c6b2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
      }),

    manzanas:
      sombra(46) +
      mapa([[60, 40, '#93b33c', '#6f8f26', '#d6e79a'], [38, 60, '#c8302b', '#97211d', '#f08a80'], [82, 60, '#c8302b', '#97211d', '#f08a80']], function (p) {
        var x = p[0], y = p[1], r = 17;
        function manzana(dx, dy, k, c) {
          var X = x + dx, Y = y + dy, R = r * k;
          return '<path d="M' + X + ' ' + (Y - R * 0.7) + ' Q' + (X + R * 0.5) + ' ' + (Y - R * 1.15) + ' ' + (X + R) + ' ' + (Y - R * 0.35) +
            ' Q' + (X + R * 1.15) + ' ' + (Y + R * 0.55) + ' ' + (X + R * 0.45) + ' ' + (Y + R * 0.95) + ' Q' + X + ' ' + (Y + R * 1.1) + ' ' + (X - R * 0.45) + ' ' + (Y + R * 0.95) +
            ' Q' + (X - R * 1.15) + ' ' + (Y + R * 0.55) + ' ' + (X - R) + ' ' + (Y - R * 0.35) + ' Q' + (X - R * 0.5) + ' ' + (Y - R * 1.15) + ' ' + X + ' ' + (Y - R * 0.7) + ' Z" fill="' + c + '"/>';
        }
        return manzana(0, 0, 1, p[3]) + manzana(-1.2, -1.2, 0.9, p[2]) +
          '<ellipse cx="' + (x - 7) + '" cy="' + (y - 6) + '" rx="3.4" ry="2" fill="' + p[4] + '" opacity=".7" transform="rotate(-35 ' + (x - 7) + ' ' + (y - 6) + ')"/>' +
          '<path d="M' + x + ' ' + (y - 11) + ' l1.5 -8" stroke="#5a3a1c" stroke-width="2.6" stroke-linecap="round"/>' +
          hoja(x + 6, y - 18, -25, 5.5, '#4d8a35');
      }),

    sardinas:
      sombra(48, 82) +
      '<path d="M10 66 L98 46 L110 72 L22 84 Z" fill="#e7e2d3"/>' +
      '<path d="M10 66 L98 46" stroke="#d3ccb8" stroke-width="1.5"/>' +
      mapa([[22, 66], [26, 56], [30, 46]], function (p) {
        return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(-11) scale(1.12)">' +
          '<path d="M2 0 L-8 -7 L-5 0 L-8 7 Z" fill="#3f6680"/>' +
          '<path d="M0 0 Q20 -9 50 -5.5 Q60 -3.5 66 0 Q60 3.5 50 5.5 Q20 9 0 0 Z" fill="#c9d1d8"/>' +
          '<path d="M1 -0.6 Q20 -9 50 -5.5 Q60 -3.5 65.5 -0.4 Q40 -3.6 1 -0.6 Z" fill="#3f6680"/>' +
          '<path d="M8 1.2 Q30 2.6 58 1.2" stroke="#9fb0bd" stroke-width="1" fill="none"/>' +
          '<path d="M52 -4 Q49 0 52 4" stroke="#8d98a2" stroke-width="1.2" fill="none"/>' +
          '<circle cx="58.5" cy="-1" r="1.7" fill="#1e2a33"/>' +
          '</g>';
      }),

    cerezas:
      sombra(40) +
      hoja(70, 14, -20, 9, '#4d7a2e') +
      mapa([[34, 60], [60, 64], [84, 56]], function (p) {
        var x = p[0], y = p[1];
        return '<path d="M' + (x - 8) + ' ' + (y - 9) + ' Q' + (x - 4) + ' ' + (y - 34) + ' 62 16 M' + (x + 8) + ' ' + (y - 6) + ' Q' + (x + 10) + ' ' + (y - 30) + ' 62 16" stroke="#56702b" stroke-width="2.2" fill="none"/>' +
          redonda(x - 8, y, 9.5, '#a3202f', '#6f1420', '#f07a86') +
          redonda(x + 8, y + 3, 9.5, '#a3202f', '#6f1420', '#f07a86');
      }),

    miel:
      sombra(30, 83) +
      '<rect x="36" y="30" width="48" height="53" rx="9" fill="#c7800f"/>' +
      '<rect x="39" y="33" width="42" height="47" rx="7" fill="#e7a325"/>' +
      '<rect x="42" y="37" width="4" height="38" rx="2" fill="#fff" opacity=".3"/>' +
      '<path d="M30 31 Q33 14 60 14 Q87 14 90 31 Q84 35 78 31 Q72 35 66 31 Q60 35 54 31 Q48 35 42 31 Q36 35 30 31 Z" fill="#a8262e"/>' +
      '<path d="M40 18 V32 M50 15 V33 M60 14 V33 M70 15 V33 M80 18 V32" stroke="#fbf6ec" stroke-width="1.6" opacity=".55"/>' +
      '<path d="M35 26 H85" stroke="#e7dcc2" stroke-width="2.2"/>' +
      '<rect x="43" y="49" width="34" height="20" rx="3" fill="#f6efd9"/>' +
      '<text x="60" y="63.5" text-anchor="middle" font-family="Atkinson Hyperlegible, sans-serif" font-weight="700" font-size="11" fill="#7a4e28">MIEL</text>',

    limones:
      sombra(46) +
      mapa([[34, 64, -10], [60, 66, 6], [86, 63, -5], [47, 46, 12], [74, 46, -8]], function (p) {
        return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' +
          '<path d="M-16 0 Q-15 -11 0 -11 Q15 -11 16 0 Q15 11 0 11 Q-15 11 -16 0 Z" fill="#c9a11a"/>' +
          '<path d="M-15 -1 Q-14 -10.5 0 -10.5 Q14 -10.5 15 -1 Q14 9 0 9 Q-14 9 -15 -1 Z" fill="#f1d03a"/>' +
          '<circle cx="-16.5" cy="0" r="2" fill="#c9a11a"/><circle cx="16.5" cy="0" r="2" fill="#c9a11a"/>' +
          '<ellipse cx="-6" cy="-5" rx="4" ry="1.8" fill="#fff6c0" opacity=".7"/>' +
          '</g>';
      }) +
      hoja(86, 32, -30, 8, '#4d8a35'),

    uvas:
      sombra(26, 83) +
      '<path d="M66 20 Q78 6 94 12 Q92 26 78 28 Q70 28 66 20 Z" fill="#5d8a3a"/>' +
      '<path d="M68 21 Q80 16 90 14" stroke="#45702a" stroke-width="1.4" fill="none"/>' +
      '<path d="M60 26 Q58 14 64 6" stroke="#6b5232" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      mapa([[5, 30], [4, 40], [4, 50], [3, 60], [2, 69], [1, 77]], function (fila) {
        var n = fila[0], y = fila[1], s = '';
        for (var i = 0; i < n; i++) {
          s += redonda(60 + (i - (n - 1) / 2) * 11.5, y, 6.6, '#73406a', '#4e2747', '#c48bb7');
        }
        return s;
      }),

    platanos:
      sombra(48, 80) +
      mapa([[0, -12, '#d9b22a'], [0, -6, '#e6c032'], [0, 0, '#f2cf3d']], function (p) {
        return '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' +
          '<path d="M20 40 Q24 72 60 74 Q92 72 104 50 Q100 52 96 54 Q84 65 60 65 Q32 63 26 40 Z" fill="' + p[2] + '" stroke="#b48a1a" stroke-width="1"/>' +
          '<path d="M104 50 L108 48" stroke="#4a3a1c" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="48" cy="68" r="1.2" fill="#8a5a1c"/><circle cx="70" cy="69" r="1" fill="#8a5a1c"/><circle cx="84" cy="64" r="1.3" fill="#8a5a1c"/>' +
          '</g>';
      }) +
      '<path d="M15 24 L26 30 L23 36 L13 30 Z" fill="#6b5232"/>',

    lechuga:
      sombra(46, 81) +
      mapa([[30, 58, 18], [48, 46, 20], [72, 46, 20], [90, 58, 18], [60, 62, 22]], function (c) {
        return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#4b8433"/>';
      }) +
      mapa([[40, 54, 15], [60, 43, 17], [80, 54, 15]], function (c) {
        return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#6aa242"/>';
      }) +
      mapa([[52, 52, 12], [68, 52, 12], [60, 42, 10]], function (c) {
        return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#a6cc68"/>';
      }) +
      '<path d="M60 76 Q54 60 42 52 M60 76 Q66 60 78 52 M60 76 Q60 58 60 40" stroke="#dcedb0" stroke-width="1.8" fill="none" opacity=".8"/>' +
      '<path d="M22 64 Q60 84 98 64 Q94 79 60 81 Q26 79 22 64 Z" fill="#3e7529"/>',

    zanahorias:
      sombra(44) +
      mapa([[74, 30, 62], [82, 43, 72], [76, 56, 80]], function (p) {
        return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' +
          '<path d="M0 0 Q-3 -14 -9 -24 M0 0 Q2 -16 1 -28 M0 0 Q5 -12 11 -22" stroke="#4a8a35" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          hoja(-9, -25, -60, 4, '#5a9a40') + hoja(1, -29, -90, 4, '#5a9a40') + hoja(11, -23, -120, 4, '#5a9a40') +
          '<path d="M-7.5 0 Q-6 30 0 58 Q6 30 7.5 0 Q0 -3 -7.5 0 Z" fill="#e2731f"/>' +
          '<path d="M3 1 Q5 24 0.6 54" stroke="#c45f14" stroke-width="2" fill="none" opacity=".6"/>' +
          '<path d="M-6 14 h4 M2 24 h4 M-4 34 h3 M1 42 h3" stroke="#b7550f" stroke-width="1.5" stroke-linecap="round"/>' +
          '</g>';
      }) +
      '<path d="M73 24 Q86 38 77 61" stroke="#a8262e" stroke-width="3" fill="none"/>'
  };

  /* ---------- Compras por nivel ---------- */
  var NIVELES = [
    // 0 · euros enteros
    [
      { id: 'huevos', texto: 'una docena de huevos', precio: 300 },
      { id: 'naranjas', texto: 'un kilo de naranjas', precio: 200 },
      { id: 'queso', texto: 'una cuña de queso', precio: 800 },
      { id: 'melon', texto: 'un melón', precio: 400 },
      { id: 'aceite', texto: 'una botella de aceite de oliva', precio: 900 },
      { id: 'flores', texto: 'un ramo de flores', precio: 600 },
      { id: 'garbanzos', texto: 'un kilo de garbanzos', precio: 300 },
      { id: 'chorizo', texto: 'una ristra de chorizo', precio: 500 },
      { id: 'lechuga', texto: 'dos lechugas', precio: 200 },
      { id: 'uvas', texto: 'un kilo de uvas', precio: 400 }
    ],
    // 1 · con medio euro
    [
      { id: 'hogaza', texto: 'una hogaza de pan', precio: 250 },
      { id: 'tomates', texto: 'un kilo de tomates', precio: 350 },
      { id: 'pimientos', texto: 'un kilo de pimientos', precio: 450 },
      { id: 'manzanas', texto: 'un kilo de manzanas', precio: 250 },
      { id: 'sardinas', texto: 'un kilo de sardinas', precio: 650 },
      { id: 'cerezas', texto: 'medio kilo de cerezas', precio: 450 },
      { id: 'miel', texto: 'un tarro de miel', precio: 750 },
      { id: 'limones', texto: 'medio kilo de limones', precio: 150 },
      { id: 'platanos', texto: 'un kilo de plátanos', precio: 350 },
      { id: 'queso', texto: 'una cuña de queso', precio: 950 }
    ],
    // 2 · con céntimos sueltos
    [
      { id: 'manzanas', texto: 'un kilo de manzanas', precio: 230 },
      { id: 'miel', texto: 'un tarro de miel', precio: 480 },
      { id: 'cerezas', texto: 'medio kilo de cerezas', precio: 370 },
      { id: 'pan', texto: 'una barra de pan', precio: 120 },
      { id: 'tomates', texto: 'un kilo de tomates', precio: 260 },
      { id: 'platanos', texto: 'un kilo de plátanos', precio: 240 },
      { id: 'lechuga', texto: 'una lechuga', precio: 130 },
      { id: 'zanahorias', texto: 'un manojo de zanahorias', precio: 160 },
      { id: 'pimientos', texto: 'un kilo de pimientos', precio: 270 },
      { id: 'huevos', texto: 'media docena de huevos', precio: 180 },
      { id: 'naranjas', texto: 'un kilo de naranjas', precio: 220 }
    ]
  ];

  var catalogo = { DIBUJOS: DIBUJOS, NIVELES: NIVELES };
  if (typeof module !== 'undefined' && module.exports) module.exports = catalogo;
  else raiz.ATOCATEJA_PRODUCTOS = catalogo;
})(this);
