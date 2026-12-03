/* Comprueba el catálogo, los textos de precios y que la ayuda siempre lleva a pagar justo.
   Uso: node herramientas/comprobar.js */
'use strict';
const path = require('path');
const raiz = path.join(__dirname, '..');
const D = require(path.join(raiz, 'dinero.js'));
const P = require(path.join(raiz, 'data', 'productos.js'));
const M = require(path.join(raiz, 'data', 'monedas.js'));

let errores = 0;
function mal(msg) { errores++; if (errores <= 30) console.error('✗ ' + msg); }
function igual(a, b, que) { if (a !== b) mal(que + ': «' + a + '» en vez de «' + b + '»'); }

// Generador con semilla, para que un fallo se pueda repetir.
function azarConSemilla(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Formato y palabras ---------- */
const N = ' ';
igual(D.formato(300), '3' + N + '€', 'Formato 3 €');
igual(D.formato(350), '3,50' + N + '€', 'Formato 3,50 €');
igual(D.formato(230), '2,30' + N + '€', 'Formato 2,30 €');
igual(D.formato(50), '0,50' + N + '€', 'Formato 0,50 €');
igual(D.formato(1205), '12,05' + N + '€', 'Formato 12,05 €');
igual(D.palabras(100), 'un euro', 'Palabras 1 €');
igual(D.palabras(350), 'tres euros con cincuenta céntimos', 'Palabras 3,50 €');
igual(D.palabras(2110), 'veintiún euros con diez céntimos', 'Palabras 21,10 €');
igual(D.palabras(3100), 'treinta y un euros', 'Palabras 31 €');
igual(D.palabras(20), 'veinte céntimos', 'Palabras 0,20 €');
igual(D.palabras(10000), 'cien euros', 'Palabras 100 €');
igual(D.palabras(12000), 'ciento veinte euros', 'Palabras 120 €');
igual(D.palabras(1000, 'pesetas'), 'mil pesetas', 'Palabras 1000 pts');
igual(D.palabras(2500, 'pesetas'), 'dos mil quinientas pesetas', 'Palabras 2500 pts');
igual(D.palabras(21, 'pesetas'), 'veintiuna pesetas', 'Palabras 21 pts');
igual(D.palabras(1, 'pesetas'), 'una peseta', 'Palabras 1 pta');

const euros = M.SISTEMAS.euros.piezas;
igual(D.nombrePieza(euros.find((p) => p.valor === 2000)), 'Billete de 20 euros', 'Nombre billete');
igual(D.nombrePieza(euros.find((p) => p.valor === 100)), 'Moneda de 1 euro', 'Nombre 1 €');
igual(D.nombrePieza(euros.find((p) => p.valor === 200)), 'Moneda de 2 euros', 'Nombre 2 €');
igual(D.nombrePieza(euros.find((p) => p.valor === 50)), 'Moneda de 50 céntimos', 'Nombre 50 cent');

/* ---------- Monedero ---------- */
const VALORES = euros.map((p) => p.valor);
igual(VALORES.join(','), '2000,1000,500,200,100,50,20,10', 'Piezas del monedero');
for (const s of Object.values(M.SISTEMAS)) {
  for (let i = 1; i < s.piezas.length; i++) if (s.piezas[i].valor >= s.piezas[i - 1].valor) mal(s.id + ': las piezas no van de mayor a menor');
  for (const p of s.piezas) {
    const svg = D.svgPieza(p, s.id);
    if (!/^<svg[^>]*>[\s\S]*<\/svg>$/.test(svg) || /NaN|undefined/.test(svg)) mal(s.id + ': dibujo raro para ' + p.valor);
  }
}

/* ---------- Catálogo ---------- */
const reglas = [
  ['euros enteros', (c) => c % 100 === 0],
  ['medio euro', (c) => c % 100 === 50],
  ['céntimos sueltos', (c) => c % 50 !== 0]
];
P.NIVELES.forEach((nivel, n) => {
  if (nivel.length < 8) mal('Nivel ' + n + ': solo ' + nivel.length + ' compras (mínimo 8)');
  const ids = new Set();
  for (const c of nivel) {
    if (ids.has(c.id)) mal('Nivel ' + n + ': «' + c.id + '» repetido');
    ids.add(c.id);
    if (!P.DIBUJOS[c.id]) mal('Sin dibujo: ' + c.id);
    else if (/NaN|undefined/.test(P.DIBUJOS[c.id])) mal('Dibujo con valores raros: ' + c.id);
    if (!Number.isInteger(c.precio) || c.precio <= 0 || c.precio % 10 !== 0) mal(c.id + ': precio ' + c.precio + ' no se puede pagar con monedas de 10 céntimos o más');
    if (!reglas[n][1](c.precio)) mal(c.id + ' (' + c.precio + ') no es de ' + reglas[n][0]);
    if (c.texto !== c.texto.toLowerCase() || /[.…,]$/.test(c.texto)) mal(c.id + ': el texto va en minúscula y sin puntuación final');
  }
});
for (const id of Object.keys(P.DIBUJOS)) {
  if (!P.NIVELES.some((n) => n.some((c) => c.id === id))) mal('Dibujo sin usar: ' + id);
}

/* ---------- Partidas: nunca se repite producto ---------- */
for (let s = 1; s <= 3000; s++) {
  const azar = azarConSemilla(s);
  for (const dif of Object.keys(D.PLANES)) {
    const plan = D.plan(dif);
    const evitar = s % 2 ? ['huevos', 'miel', 'tomates', 'pan', 'queso'] : [];
    const compras = D.elegirCompras(P.NIVELES, plan, evitar, azar);
    if (compras.length !== 5) mal('La partida no tiene 5 compras');
    if (new Set(compras.map((c) => c.id)).size !== compras.length) mal('Producto repetido en la partida (semilla ' + s + ', ' + dif + ')');
    compras.forEach((c, i) => { if (c.nivel !== plan[i]) mal('Nivel cambiado en la compra ' + (i + 1)); });
    if (evitar.length && compras.some((c) => evitar.includes(c.id))) mal('Repite producto de la partida anterior (semilla ' + s + ')');
  }
}
igual(D.plan('progresiva').join(','), '0,0,1,1,2', 'Plan progresivo');

/* ---------- La ayuda siempre llega a pagar justo ---------- */
const precios = [...new Set(P.NIVELES.flat().map((c) => c.precio))];
const azar = azarConSemilla(7);
let pruebas = 0;
for (const precio of precios) {
  for (let k = 0; k < 400; k++) {
    // Un mostrador cualquiera (vacío, corto o pasado).
    const mesa = [];
    const n = Math.floor(azar() * 7);
    for (let i = 0; i < n; i++) mesa.push(VALORES[Math.floor(azar() * VALORES.length)]);
    let pasos = 0, s;
    while ((s = D.sugerencia(precio, mesa, VALORES)).accion !== 'pagar') {
      if (s.accion === 'poner') mesa.push(s.valor);
      else {
        const i = mesa.indexOf(s.valor);
        if (i < 0) { mal('La ayuda pide recoger una pieza que no está'); break; }
        mesa.splice(i, 1);
      }
      if (++pasos > 30) { mal('La ayuda no llega a ' + precio + ' desde ' + mesa.join('+')); break; }
    }
    if (D.suma(mesa) !== precio && pasos <= 30) mal('La ayuda dice «pagar» y no está justo');
    pruebas++;
  }
}

if (errores) {
  console.error('\n' + errores + ' problema(s).');
  process.exit(1);
}
console.log('✓ Todo en orden: ' + P.NIVELES.map((n) => n.length).join(' + ') + ' compras en 3 niveles, ' +
  Object.keys(P.DIBUJOS).length + ' dibujos, ' + pruebas + ' mostradores resueltos con la ayuda.');
