# A tocateja

Juego de pagar en el mercado para personas mayores con Alzheimer, demencia o deterioro cognitivo leve. Hermano de *Dicho y hecho*, *Garbanzo negro*, *Capicúa*, *Las cuarenta*, *Que ni pintado* y *Cada mochuelo a su olivo*.

La tendera dice qué se lleva usted y cuánto cuesta («Por una docena de huevos, son… 3 €»). Usted toca billetes y monedas de su monedero, que caen al mostrador; el mostrador suma solo. Cuando crea que ha puesto lo justo, pulse **Pagar**.

- Partida de **5 compras**: las dos primeras en euros enteros, las dos siguientes con medio euro y la última con céntimos sueltos.
- **Monedero ilimitado**: billetes de 20, 10 y 5 €; monedas de 2 €, 1 €, 50, 20 y 10 céntimos (sin las de 1, 2 y 5 céntimos).
- **No se puede perder**: no hay tiempo, ni puntos, ni vidas. Si falta o sobra, la tendera lo dice con amabilidad y se vuelve a intentar. A partir del segundo intento fallido de una compra, se marca con un círculo la pieza que conviene poner o recoger (o el botón Pagar, si ya está justo).
- Modo claro y oscuro según el dispositivo. Respeta «reducir movimiento».
- Sonido de monedas opcional (desactivado por defecto), en la portada.
- HTML, CSS y JavaScript sin frameworks ni compilación. PWA instalable que funciona sin conexión. Sin cuentas, anuncios ni analíticas.

## Archivos

```
index.html            Las tres pantallas: inicio, compra y final
styles.css            Aspecto (toldo, mostrador de madera, pizarra del precio)
app.js                Lógica de la página
dinero.js             Cuentas, formato de precios, ayuda y dibujos del dinero (sin nada de la página)
data/productos.js     Las compras de cada nivel y los dibujos de los productos
data/monedas.js       Billetes y monedas (euros; pesetas preparadas para más adelante)
fonts/                Atkinson Hyperlegible y Fraunces (licencia SIL OFL, incluida)
icons/                Logo e iconos (monedero de boquilla con una moneda de euro)
manifest.webmanifest  Datos de la app instalable
sw.js                 Service worker: guarda todo para usarlo sin conexión
herramientas/         comprobar.js: revisa el catálogo y las cuentas
```

## Probarlo en el ordenador

El service worker necesita un servidor (no funciona abriendo el archivo con doble clic). En la carpeta del proyecto:

```sh
python3 -m http.server 8000
```

y abra `http://localhost:8000`.

Para comprobar el catálogo, los textos de los precios y la ayuda:

```sh
node herramientas/comprobar.js
```

## Publicarlo en GitHub Pages

En el repositorio de GitHub: **Settings → Pages → Build and deployment**, origen «Deploy from a branch», rama `main` y carpeta `/ (root)`. Todas las rutas son relativas, así que funciona también dentro de una subcarpeta (`usuario.github.io/atocateja/`).

## Instalarlo en el móvil o la tableta

Abra la dirección de GitHub Pages con conexión a internet:

- **iPhone o iPad** (Safari): botón **Compartir** → **Añadir a pantalla de inicio**.
- **Android** (Chrome): menú **⋮** → **Instalar aplicación** (o **Añadir a pantalla de inicio**).

Aparece el monedero verde en la pantalla de inicio. Después de abrirlo una vez, funciona sin conexión.

### Actualizar la app ya instalada

La app guarda una copia de todo y la renueva en segundo plano cada vez que se abre con internet; los cambios se ven la vez siguiente que se abre. Para forzar que todos los dispositivos descarguen la versión nueva, cambie `VERSION` al principio de `sw.js` (por ejemplo, de `'v1'` a `'v2'`). Si añade archivos nuevos, añádalos también a la lista `RECURSOS` de `sw.js`.

## Cómo añadir productos

Las compras están en `data/productos.js`, en `NIVELES`:

```js
{ id: 'huevos', texto: 'una docena de huevos', precio: 300 },
```

| Campo | Qué es |
|---|---|
| `id` | El nombre del dibujo (en `DIBUJOS`, en el mismo archivo). En una partida no sale dos veces el mismo `id`. |
| `texto` | Lo que dice la tendera después de «Por …», en minúscula y sin punto. |
| `precio` | En **céntimos** (`350` = 3,50 €). Siempre múltiplo de 10. |

Reglas de cada nivel: nivel 0, euros enteros (`300`); nivel 1, con medio euro (`250`); nivel 2, con céntimos que no sean medio euro (`230`). Cada nivel necesita al menos 8 compras. `node herramientas/comprobar.js` avisa si algo no cumple.

Los dibujos son SVG planos con `viewBox="0 0 120 90"`; mire los que ya hay para mantener el estilo (colores sobrios, una sombra suave en el suelo, sin caras ni mascotas).

## Preparado para más adelante

- **Modo pesetas**: las piezas (monedas de 5, 25, 100 y 500 pesetas; billetes de 1000 y 2000) están en `data/monedas.js` con `disponible: false`, y `dinero.js` ya sabe escribir y leer precios en pesetas. Falta poner precios en pesetas a las compras y ofrecerlo en un menú.
- **Ajuste de dificultad** para cuidadores: `app.js` guarda `dificultad` en los ajustes (`'progresiva'`, `'enteros'` o `'medios'`, ver `PLANES` en `dinero.js`). Falta el menú que lo cambie.

## Créditos

- Fuentes: [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) (Braille Institute) y [Fraunces](https://github.com/undercasetype/Fraunces), ambas con licencia SIL Open Font License 1.1 (ver `fonts/`).
- Los billetes y monedas están dibujados a propósito para este juego: recuerdan a los euros por el color y el tamaño, pero no copian su diseño.
