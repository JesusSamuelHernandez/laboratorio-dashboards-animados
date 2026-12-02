# Clases CSS

`tema.css` usa clases cortas. Para que no choquen con las de tu proyecto:

- **Tus widgets propios** llevan el prefijo `dsh-` (o uno tuyo) en todas sus clases: `.dsh-fila`, `.dsh-mapa-marca`…
- **Lo nuevo** del catálogo usa `dsh-`. Las clases anteriores conservan su nombre para no romper páginas ya exportadas.

## Reservadas (no las reutilices con otro significado)
- **Estructura:** `.app`, `.grid`, `.foto`, `.z-<zona>`, `.zona-multi`, `.w`, `.w-<tipo>`, `.vidrio`, `.grande`, `.modal`, `.mosaico`, `#dash-zonas`.
- **Encabezado y controles:** `.enc`, `.ctls`, `.sub`, `.btn`, `.amp`, `.sel`, `.menu`, `.abierto`, `.opc`, `.seg`.
- **Estado:** `.fsel` (elemento elegido por un filtro), `.hay-sel` (contenedor con algo elegido: atenúa el resto), `.sin-datos` y `.est-vacio` (estado vacío), `.on`.
- **Gráficas:** `.col`, `.barra`, `.cols`, `.ejey`, `.leg`, `.leyenda`, `.lt`, `.lt-i`, `.tt` (tooltip), `.tip`, `.lienzo`, `.tsvg`, `.dsh-marca`, `.dv*`, `.cl-*`, `.tabla*`, `.c-*`, `.kpi*`, `.arco*`.
- **Nuevos (prefijo `dsh-`):** `.dsh-filtros`, `.dsh-controles`, `.dsh-chips`, `.dsh-chip`, `.dsh-limpiar`, `.dsh-cuad`, `.dsh-rej`, `.dsh-cuadro`, `.dsh-leyenda`, `.dsh-item`, `.dsh-sel`, `.dsh-sel-p`, `.dsh-marca`, `.dsh-plantilla`.
- **Cabecera:** `.cab`, `.logo`, `.busca`, `.camp`, `.usr`, `.av`, `.csel`, `.tsel`.

`.mk` (marcador de mapa) y el resto del estilo del mapa se eliminaron: ya no existen.

## Los más propensos a chocar
`.btn`, `.menu`, `.sel`, `.tt`, `.tip`, `.col`, `.leg`, `.on`, `.w`, `.sub`. Si tu página ya los usa, carga `tema.css` y reescribe los tuyos con prefijo, o aísla el tablero dentro de un contenedor propio.
