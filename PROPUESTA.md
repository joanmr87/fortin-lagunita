# Propuesta: nueva web del Fortín Lagunita

Para: Intendenta Silvia Penilla, Municipalidad de Ingeniero Huergo
Rama: `propuesta-renovacion` (la web actual queda intacta en `main`)

## Por qué renovar

La web publicada hoy en fortinlagunita.com.ar es de febrero de 2023 y quedó desactualizada:

- El título que muestra Google y la pestaña del navegador sigue siendo el de la plantilla: *"Business - Webflow HTML website template"*.
- No tiene tarifas, horarios de temporada, teléfono de consulta ni cómo llegar.
- La página de "Fotos" está vacía y las secciones se llaman `/team` y `/blog` (restos de la plantilla).
- No refleja la nueva etapa: el Municipio retomó la administración y abrió la temporada 2026/2027 con el predio recuperado.
- Las fotos pesan 31 MB en total; en un celular con datos móviles tarda mucho en cargar.

## Qué trae la nueva versión

Una sola página, pensada primero para el celular (desde donde la gente busca "dónde ir a la pileta / al río").

| Sección | Qué resuelve |
|---|---|
| Portada con el río "vivo" | La foto del río ondula en tiempo real y hace ondas al pasar el dedo o el mouse. Es lo primero que se ve y lo que más se recuerda. |
| Temporada 2026/2027 | El mensaje de la gestión: el Fortín recuperado, capacidad para 5.000 personas, entrada gratis de lunes a jueves. Números animados. |
| Qué hacer | Playa, tobogán, canotaje, parador y plaza, con fotos reales. |
| Tarifas y horarios | El flyer oficial convertido en texto que se lee en el celular y que Google puede indexar: entrada, tobogán, parrilla, carpa, casilla, dormis y artesanos. Fondo con luz de agua animada. |
| Dormis | Equipamiento, horarios de ingreso y egreso, precio y botón para llamar. |
| Servicios | Sanitarios, guardavidas, silla anfibia, seguridad nocturna y el resto. |
| Video de la puesta en valor | Hoy abre el reel oficial; con el archivo se reproduce dentro de la web. |
| Galería | Tira que se desliza con el dedo y visor a pantalla completa. |
| Historia | El origen del nombre (el km 1120 y las lagunas), con un efecto de lectura al hacer scroll. |
| Normas | Las reglas de convivencia, en tono amable. |
| Cómo llegar | Mapa, indicaciones desde la Ruta 22 y el teléfono de consultas. |

Además:

- **Botón flotante para llamar** (2984 40-9402) en toda la página.
- **Liviana:** las fotos bajaron de 31 MB a ~10 MB, con versiones chicas para celular.
- **Accesible**, como corresponde a un *Área Recreativa Accesible*: textos con buen contraste, navegación con teclado y sin animaciones para quien lo pide en su teléfono.
- **Lista para buscadores y redes:** título, descripción y vista previa al compartir por WhatsApp.
- Sin costos de licencias ni plataformas pagas: HTML, CSS y JavaScript propios, con hosting en Netlify.

## Material que haría falta del Municipio

Para la versión final:

1. **Tomas de dron** del predio y del río (video .mp4 corto, 10 a 20 segundos, sin audio, para la portada). No hay material aéreo publicado en internet.
2. **El video original** de la puesta en valor (el reel del 9/12), para reproducirlo dentro de la web.
3. **El logo nuevo** en alta calidad (el del flyer 2026/2027). Hoy la propuesta usa un isotipo provisorio.
4. **Fotos nuevas** de la temporada: las luminarias nuevas, el escenario y las noches con música.
5. Confirmar si los dormis se reservan por teléfono, WhatsApp u otro medio.

## Siguientes pasos posibles

- Reservas de dormis y parcelas con formulario o WhatsApp.
- Agenda de eventos de la temporada (shows, torneos, actividades para chicos).
- Aviso del estado del día (abierto, cerrado por clima, bandera de río).
- Panel simple para que el Municipio actualice tarifas y avisos sin programar.

## Cómo verla

```bash
cd fortin-lagunita
python3 -m http.server 4173
```

y abrir http://localhost:4173. También se puede publicar como vista previa en Netlify sin tocar la web actual.
