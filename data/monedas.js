/* A tocateja — el dinero del monedero.

   Cada sistema tiene sus piezas, de mayor a menor. Los valores van en la unidad más pequeña que se usa:
   céntimos para los euros, pesetas para las pesetas.

   Billetes: { valor, tipo: 'billete', ancho, alto (mm reales), color, oscuro }
   Monedas:  { valor, tipo: 'moneda', diametro (mm reales), metal }
     metal: 'bimetal-plata-fuera' (2 €), 'bimetal-oro-fuera' (1 €), 'oro' (céntimos),
            'oro-muescas' (20 céntimos: borde con siete muescas), 'oro-agujero' y 'plata' (pesetas).

   Los colores de los billetes recuerdan a los de verdad, pero el dibujo es propio:
   no copia el diseño real (sin puentes, ventanas ni mapas). */
(function (raiz) {
  'use strict';

  var SISTEMAS = {
    euros: {
      id: 'euros',
      disponible: true,
      piezas: [
        { valor: 2000, tipo: 'billete', ancho: 133, alto: 72, color: '#3f6fae', oscuro: '#2b4f80' },
        { valor: 1000, tipo: 'billete', ancho: 127, alto: 67, color: '#b9473f', oscuro: '#8c312b' },
        { valor: 500, tipo: 'billete', ancho: 120, alto: 62, color: '#6c7a7c', oscuro: '#4c585a' },
        { valor: 200, tipo: 'moneda', diametro: 25.75, metal: 'bimetal-plata-fuera' },
        { valor: 100, tipo: 'moneda', diametro: 23.25, metal: 'bimetal-oro-fuera' },
        { valor: 50, tipo: 'moneda', diametro: 24.25, metal: 'oro' },
        { valor: 20, tipo: 'moneda', diametro: 22.25, metal: 'oro-muescas' },
        { valor: 10, tipo: 'moneda', diametro: 19.75, metal: 'oro' }
      ]
    },

    // Preparado para el modo pesetas (todavía no se ofrece en el juego).
    pesetas: {
      id: 'pesetas',
      disponible: false,
      piezas: [
        { valor: 2000, tipo: 'billete', ancho: 138, alto: 65, color: '#b5485a', oscuro: '#86303f' },
        { valor: 1000, tipo: 'billete', ancho: 130, alto: 65, color: '#4c8a5c', oscuro: '#346442' },
        { valor: 500, tipo: 'moneda', diametro: 28, metal: 'oro' },
        { valor: 100, tipo: 'moneda', diametro: 24.5, metal: 'oro' },
        { valor: 25, tipo: 'moneda', diametro: 19.5, metal: 'oro-agujero' },
        { valor: 5, tipo: 'moneda', diametro: 17.5, metal: 'oro' }
      ]
    }
  };

  var datos = { SISTEMAS: SISTEMAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = datos;
  else raiz.ATOCATEJA_MONEDAS = datos;
})(this);
