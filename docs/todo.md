# TODO - Auditoria tecnica y GAP UI/UX (YouTube-like)

Fecha de actualizacion: 2026-02-14
Iteracion actual: 9

## 1) Certezas activas del producto y arquitectura
1. Objetivo UX/UI: experiencia cercana a YouTube en tema claro.
2. Rutas confirmadas para esta fase: `/` (home) y `/watch` (sin rutas nuevas para secciones mock).
3. Secciones `Shorts`, `Suscripciones`, `Biblioteca` e `Historial` se mantienen via `?section=`.
4. Contratos de dominio activos:
   - `VideoSummary`: `id`, `title`, `category`, `thumbnailUrl`, `watchUrl`, `durationLabel?`.
   - `WatchDetails`: `id`, `title`, `videoUrl`, `subtitleUrl?`, `extension`, `related`.
5. La app mantiene clean architecture por capas y TypeScript `strict`.
6. No se cambian endpoints backend en esta iteracion (`/api/catalog`, `/api/watch?v=...`).
7. En `production` no hay fallback a mocks cuando fallan API moderna y legacy.

## 2) Estado heredado de iteracion 8 (resumen tecnico)
1. `/api/watch` ya soporta normalizacion dual (shape moderno y legacy-shape).
2. Para MKV, frontend fuerza `subtitleUrl` canonico `/subtitles/<videoId>.mkv`.
3. Estado tecnico validado en iteracion 8: `npm run typecheck`, `npm run test`, `npm run build` en verde.
4. Cobertura de referencia en iteracion 8: `35.52%` lines/statements, `68.49%` branches, `80%` functions.

## 3) Objetivos aprobados para iteracion 9 (UI/UX)

### 3.1 Tareas `Alta` (ejecucion end-to-end)
- [Hecha][Alta][T-017] Unificar busqueda en top bar y eliminar buscador duplicado del feed.
- [Pendiente][Alta][T-018] Redisenar top bar sticky/fixed con logo, search centrado y acciones a la derecha.
- [Pendiente][Alta][T-019] Redisenar sidebar en modo rail con estado colapsable (icon+label / solo icon).
- [Pendiente][Alta][T-020] Ajustar home feed con grid responsive: 1 (mobile), 2 (tablet), 3-4 (desktop), 5-6 (wide).
- [Pendiente][Alta][T-021] Mantener chips de categorias horizontales y scrollables en mobile.
- [Pendiente][Alta][T-022] Consolidar patron `VideoCard` reusable para feed y relacionados.
- [Pendiente][Alta][T-023] Actualizar `VideoCard`: thumb 16:9, overlay de duracion, titulo max 2 lineas, metadata minima.
- [Pendiente][Alta][T-024] Cambiar accion grande de guardar por menu compacto de acciones mock.
- [Pendiente][Alta][T-025] Reestructurar `WatchPage` a 2 columnas en desktop y relacionados debajo en mobile.
- [Pendiente][Alta][T-026] Pasar info tecnica de video a bloque secundario (acordeon/detalles), sin panel dominante.
- [Pendiente][Alta][T-027] Implementar util `displayTitle` para limpiar nombres de archivo crudos y aplicarlo en card/watch.
- [Pendiente][Alta][T-028] Reforzar tokens CSS globales (radio, sombras, spacing 8px, tipografia, neutrales, focus ring).
- [Pendiente][Alta][T-029] Validar accesibilidad base (label/aria/focus visible) y responsive entre 360-1440.

### 3.2 Tareas `Media` / bloqueadas por decisiones de mayor nivel
- [En progreso][Media][T-006] Pruebas SFC criticas (`CatalogPage`, `WatchPage`, `AppHeader`).
- [En progreso][Media][T-013] Cierre de auditoria de accesibilidad completa.
- [En progreso][Media][T-016] Acordar contrato final versionado de `/api/watch` + fecha de deprecacion del legacy-shape.
- [Bloqueada][Media][T-030] Definir roadmap de metadata extendida (`channel`, `views`, `publishedAt`) en contrato backend.

## 4) Riesgos de iteracion 9 y mitigacion
1. Regresion de layout por header sticky + sidebar colapsable.
   - Mitigacion: validar breakpoints 360/768/1024/1440 y revisar offsets `top`/`height`.
2. Conflictos entre utilidades Bootstrap y CSS custom.
   - Mitigacion: namespace por componente + tokens globales estables en `src/styles/main.css`.
3. Regresion de busqueda al remover input del feed.
   - Mitigacion: mantener sincronizacion por query `q` desde top bar.
4. Mayor deuda si sigue contrato dual `/api/watch` sin fecha de salida.
   - Mitigacion: coordinar plan de deprecacion (T-016) con backend.

## 5) Criterios de aceptacion activos
1. Responsive funcional entre 360 y 1440.
2. Sidebar colapsa/expande sin romper layout.
3. Grid de home adapta columnas segun viewport.
4. Cards limpias y consistentes en feed y related.
5. `WatchPage` muestra relacionados a la derecha (desktop) y abajo (mobile).
6. Sin cambios en endpoints ni modelos de dominio.
7. Typecheck y test suite deben permanecer en verde.

## 6) Coordinacion documental obligatoria
1. Mantener este backlog alineado con `AGENTS.md`.
2. Mantener estado FE/BE en `docs/fe-be-communication.md`.
3. Si cambia comportamiento de contratos o fallback, actualizar los 3 documentos en la misma iteracion.
