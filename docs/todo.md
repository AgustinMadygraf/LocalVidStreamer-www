# TODO - Auditoria tecnica y GAP UI/UX (YouTube-like)

Fecha de auditoria: 2026-02-14
Iteracion actual: 7

## 1) Certezas existentes
1. La app apunta a una replica cercana a YouTube.
2. El tema visual por defecto es claro estilo YouTube.
3. En `/watch` la columna de recomendados va a la derecha en desktop y debajo en mobile.
4. Las acciones sociales (`Like`, `Share`, `Subscribe`) son mock y ya estan implementadas.
5. `T-001`, `T-004`, `T-007`, `T-008`, `T-010` y `T-011` estan cerradas.
6. Hay cobertura global baja en lineas/statements (32.59%), aunque funciones y ramas estan mejor cubiertas.

## 2) Nuevas certezas (recomendacion final)
1. `T-002`: el fallback a `mockData` queda habilitado solo en `development/test`; en `production` falla con error explicito.
2. `T-003`: el primer alcance del puerto de persistencia cubre solo `my list` + `continue watching`; `watchEngagement` entra en fase 2.
3. `T-006`: antes de tests `.vue`, se recomienda upgrade de Vitest compatible con Vite 6.
4. `T-009`: la home objetivo es feed unico (estilo YouTube), no rieles por categoria.
5. `T-009`: la navegacion objetivo incluye sidebar completa (Inicio, Shorts, Suscripciones, Biblioteca, Historial).

## 3) Evaluacion de opciones (ventajas y desventajas)

### Q1 - Fallback a mocks en `production` vs solo `development/test`
- Opcion A: mantener mocks en `production`.
  - Ventajas: UX no se corta si backend falla.
  - Desventajas: oculta incidentes reales y puede mostrar datos ficticios en entorno real.
- Opcion B: limitar mocks a `development/test`.
  - Ventajas: comportamiento productivo transparente, errores visibles y trazables.
  - Desventajas: UX degradada cuando backend cae.
- Recomendacion final: Opcion B.

### Q2 - Puerto de persistencia incluye `watchEngagement` ahora vs fase 2
- Opcion A: incluir todo ahora (`my list`, `continue watching`, `watchEngagement`).
  - Ventajas: arquitectura uniforme desde el inicio.
  - Desventajas: mayor riesgo de regresion y alcance mas grande.
- Opcion B: fase 1 con `my list` + `continue watching`; fase 2 para `watchEngagement`.
  - Ventajas: entrega incremental segura y pruebas mas enfocadas.
  - Desventajas: coexistencia temporal de dos mecanismos de persistencia.
- Recomendacion final: Opcion B.

### Q3 - Mantener Vitest actual vs actualizar para tests `.vue`
- Opcion A: mantener version actual y evitar tests SFC.
  - Ventajas: cero migracion inmediata.
  - Desventajas: limita calidad de pruebas de UI critica.
- Opcion B: actualizar Vitest para compatibilidad con Vite 6 y habilitar tests SFC.
  - Ventajas: mejor cobertura de UI/UX y menor riesgo de regresion visual/comportamental.
  - Desventajas: costo de migracion y ajuste de toolchain.
- Recomendacion final: Opcion B.

### Q4 - Home con feed unico vs rieles por categoria
- Opcion A: feed unico.
  - Ventajas: replica mas fiel de YouTube y jerarquia de descubrimiento clara.
  - Desventajas: requiere redisenar parte del catalogo actual.
- Opcion B: rieles por categoria.
  - Ventajas: reutiliza estructura existente.
  - Desventajas: se parece mas a streaming-library que a YouTube.
- Recomendacion final: Opcion A.

### Q5 - Sidebar completa vs minima
- Opcion A: sidebar completa.
  - Ventajas: patron YouTube consistente y mejor escalabilidad de navegacion.
  - Desventajas: mayor trabajo inicial de UI.
- Opcion B: sidebar minima.
  - Ventajas: menor esfuerzo inmediato.
  - Desventajas: menor fidelidad al objetivo y posible retrabajo futuro.
- Recomendacion final: Opcion A.

## 4) Estado por tarea

### Clean Architecture / DDD / SOLID
- [Hecha][Alta][T-001] Corregir dependencia invalida `application -> features` para `SubtitleStatus`.
- [Hecha][Alta][T-002] Separar `videoGateway` (infra/http) de reglas legacy y fallback a mocks en servicios especializados.
  - Estado: `videoGateway` orquesta, `videoGatewayHttp` encapsula transporte, `videoGatewayLegacy` encapsula compatibilidad legacy y `videoGatewayFallback` aplica politica por entorno.
- [Hecha][Alta][T-003] Introducir puertos para persistencia de personalizacion.
  - Estado: tipos de personalizacion en dominio, puerto en aplicacion y store desacoplado de `localStorage` directo via `personalizationRepository`.

### Buenas practicas Vue + TypeScript
- [Hecha][Alta][T-004] Corregir semantica visual de estados en `StatusBox`.
- [Hecha][Alta][T-005] Extraer composables de pagina (`CatalogPage`, `WatchPage`) para reducir logica en componentes de vista.
  - Estado: `useCatalogSearchSync` + `useWatchSocialActions` aplicados.
- [En progreso][Media][T-006] Agregar pruebas de componentes UI criticos.
  - Estado: existe `test:coverage` y base de unit tests estable (`35` tests verdes).
  - Falta: upgrade de Vitest/toolchain para habilitar tests `.vue` sin friccion de versiones.

### UI/UX GAP contra objetivo YouTube
- [Hecha][Alta][T-007] Alinear metadatos base del shell (`lang=es`, titulo app).
- [Hecha][Alta][T-008] Definir direccion visual objetivo.
- [Hecha][Alta][T-009] Implementar arquitectura de navegacion (feed unico + sidebar completa + chips globales).
  - Estado: sidebar completa activa, home en feed unico y chips globales funcionales.
- [Hecha][Alta][T-010] Definir layout de watch page tipo YouTube.
- [Hecha][Alta][T-011] Implementar acciones sociales mock en watch page.
- [Hecha][Alta][T-012] Implementar skeletons y microinteracciones de foco/hover.
  - Estado: skeletons en Home y Watch + transiciones de cards/feed.
- [En progreso][Media][T-013] Auditoria de accesibilidad (teclado, foco visible, contraste, labels ARIA).
  - Avance: skip link, `aria-current`, `aria-pressed`, `aria-live`, labels contextuales y checklist formal en `docs/a11y-audit-2026-02-14.md`.
  - Falta: ejecutar la checklist completa (validacion automatizada + pruebas manuales de teclado por flujo).

## 5) Orden de ejecucion sugerido
1. T-006
2. T-013

## 6) Cambios aplicados (iteraciones previas)
1. Se elimino el acoplamiento de capas para `SubtitleStatus`.
2. Se corrigio semantica visual en `StatusBox`.
3. Se alineo shell base (`index.html`) con idioma y branding.
4. Se implementaron acciones sociales mock persistentes en `WatchPage`.
5. Se extrajo capa HTTP de `videoGateway` a modulo dedicado.
6. Se movieron tipos de personalizacion a dominio y se agrego puerto de aplicacion.
7. Se extrajo sincronizacion de busqueda de catalogo a composable.
8. Se agrego `test:coverage` para estandarizar medicion de cobertura.
9. Se migro Home a feed unico con sidebar completa y chips globales.
10. Se agregaron skeletons y mejoras iniciales de accesibilidad global.
11. Se corrigio robustez de `watch` ante payload moderno incompleto (`id` ausente) y timeout corto en `/api/watch`.
12. Se documento auditoria WCAG AA en `docs/a11y-audit-2026-02-14.md` y se agregaron labels ARIA contextuales en UI critica.

## 7) Preguntas abiertas
1. Para T-006: autorizas ejecutar upgrade de `vitest` y `@vitest/coverage-v8` para habilitar tests de componentes `.vue` en esta rama?
2. Para T-006: confirmas que el alcance minimo de pruebas SFC sea `CatalogPage.vue`, `WatchPage.vue` y `AppHeader.vue`?
