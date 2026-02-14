# TODO - Auditoria tecnica y GAP UI/UX (YouTube-like)

Fecha de auditoria: 2026-02-14
Iteracion actual: 8

## 1) Certezas existentes
1. El objetivo funcional y visual es una replica cercana a YouTube (tema claro + feed principal).
2. La arquitectura por capas quedo separada en `videoGateway` (orquestacion), `videoGatewayHttp` (transporte), `videoGatewayLegacy` (compatibilidad legacy) y `videoGatewayFallback` (politica de fallback).
3. En `production` no se usan mocks cuando fallan API moderna y legacy; en ese caso se lanza error explicito.
4. La configuracion usa fallback por defecto desde `config.ts` cuando no hay variables en `.env`.
5. La navegacion principal ya usa sidebar completa y home tipo feed unico.
6. La watch page mantiene layout tipo YouTube y acciones sociales mock persistentes.
7. Hay base de tests automatizados estable y ejecutable por CI local.

## 2) Nuevas certezas
1. El backend/proxy puede devolver en `/api/watch` un payload con forma legacy (`videoId`, `relatedVideos`) en lugar de la forma moderna esperada por frontend (`id`, `related[]`).
2. Se implemento normalizacion defensiva de `/api/watch` para soportar ambas formas sin romper el dominio.
3. Para videos MKV se forza `subtitleUrl` canonico `/subtitles/<videoId>.mkv` para consistencia dev/prod en el flujo EN->ES.
4. Se corrigio el typing de `relatedVideos` (`thumbnailUrl`) en la normalizacion para evitar regresiones de TypeScript.
5. Validacion tecnica de la iteracion: `npm run typecheck` OK, `npm run test` OK, `npm run build` OK.
6. Cobertura actual real (`npm run test:coverage`): `35.52%` statements/lines, `68.49%` branches, `80%` functions (38 tests verdes).

## 3) Evaluacion de preguntas y opciones

### Q1 - Politica MKV: respetar `subtitleUrl` del backend vs forzar endpoint canonico
- Opcion A: respetar siempre `subtitleUrl` enviado por `/api/watch`.
  - Ventajas: backend define completamente el flujo.
  - Desventajas: hoy produce inconsistencia dev/prod y mezcla de idioma/fuente de subtitulos.
- Opcion B: forzar en frontend el endpoint canonico para MKV (`/subtitles/<videoId>.mkv`).
  - Ventajas: comportamiento estable y predecible entre entornos; simplifica diagnostico.
  - Desventajas: reduce flexibilidad hasta que backend exponga metadata formal.
- Recomendacion final: Opcion B (vigente en esta iteracion).

### Q2 - Contrato `/api/watch`: compatibilidad dual permanente vs contrato versionado
- Opcion A: mantener compatibilidad dual de forma indefinida.
  - Ventajas: tolera backends heterogeneos sin frenar deploys.
  - Desventajas: deuda tecnica creciente y mayor complejidad en frontend.
- Opcion B: exigir contrato moderno inmediato y romper compatibilidad legacy-shape.
  - Ventajas: dominio mas limpio y menos ramas condicionales.
  - Desventajas: riesgo operativo alto si hay servidores no migrados.
- Opcion C: compatibilidad dual temporal + plan de deprecacion con fecha.
  - Ventajas: equilibrio entre estabilidad operativa y reduccion de deuda.
  - Desventajas: requiere coordinacion activa con backend.
- Recomendacion final: Opcion C.

### Q3 - Estrategia de pruebas UI: mantener solo unit tests TS vs sumar pruebas SFC `.vue`
- Opcion A: mantener cobertura solo en servicios/stores/use-cases.
  - Ventajas: bajo costo inmediato.
  - Desventajas: alto riesgo de regresiones visuales y de interaccion.
- Opcion B: incorporar pruebas SFC criticas (`CatalogPage`, `WatchPage`, `AppHeader`).
  - Ventajas: cubre flujos UI de mayor impacto y mejora confianza en releases.
  - Desventajas: requiere ajustar toolchain y fixtures.
- Recomendacion final: Opcion B (incremental, por fases).

## 4) Recomendacion final consolidada
1. Mantener la politica MKV canonica en frontend hasta que backend publique contrato estable con metadata explicita de subtitulos.
2. Mantener normalizacion dual en `/api/watch` como puente temporal y abrir deprecacion formal del payload legacy-shape.
3. Priorizar siguiente sprint tecnico en pruebas SFC criticas para subir cobertura efectiva sobre UI.
4. Mantener fallback a mocks solo en `development/test` para no ocultar incidentes de produccion.

## 5) Estado por tarea

### Clean Architecture / DDD / SOLID
- [Hecha][Alta][T-001] Corregir dependencia invalida `application -> features` para `SubtitleStatus`.
- [Hecha][Alta][T-002] Separar gateway HTTP, compatibilidad legacy y fallback por entorno.
- [Hecha][Alta][T-003] Introducir puertos de persistencia de personalizacion.
- [Hecha][Alta][T-014] Normalizar payload de `/api/watch` (moderno + legacy-shape) hacia `WatchDetails`.
- [Hecha][Alta][T-015] Forzar `subtitleUrl` canonico para MKV en `withDerivedSubtitleUrl`.
- [En progreso][Media][T-016] Definir con backend contrato final versionado de `/api/watch` + plan de deprecacion.

### Buenas practicas Vue + TypeScript
- [Hecha][Alta][T-004] Corregir semantica visual de estados en `StatusBox`.
- [Hecha][Alta][T-005] Extraer composables de pagina para reducir logica en vistas.
- [En progreso][Media][T-006] Agregar pruebas SFC para UI critica.
  - Avance: `test:coverage` operativo y 38 tests verdes.
  - Falta: suite inicial de pruebas `.vue` para `CatalogPage`, `WatchPage`, `AppHeader`.

### UI/UX GAP contra objetivo YouTube
- [Hecha][Alta][T-007] Alinear metadatos base del shell (`lang=es`, titulo app).
- [Hecha][Alta][T-008] Definir direccion visual objetivo.
- [Hecha][Alta][T-009] Implementar feed unico + sidebar completa + chips globales.
- [Hecha][Alta][T-010] Definir layout de watch page tipo YouTube.
- [Hecha][Alta][T-011] Implementar acciones sociales mock en watch page.
- [Hecha][Alta][T-012] Implementar skeletons y microinteracciones base.
- [En progreso][Media][T-013] Cierre de auditoria de accesibilidad (teclado, foco, contraste, ARIA).

## 6) Orden de ejecucion sugerido (proxima iteracion)
1. T-016 (alineacion de contrato backend con fecha de deprecacion).
2. T-006 (pruebas SFC de UI critica).
3. T-013 (ejecucion completa de checklist a11y).

## 7) Cambios aplicados en esta iteracion
1. Se agrego compatibilidad robusta para payload legacy-shape en `/api/watch`.
2. Se fijo politica estable de subtitulos MKV a endpoint canonico.
3. Se agrego test de regresion para normalizacion de payload moderno/legacy en `videoGateway`.
4. Se valido estado tecnico con typecheck, tests y build en verde.

## 8) Preguntas abiertas (bloqueantes reales)
1. Backend: fecha objetivo para exponer contrato versionado unico de `/api/watch` y retirar payload legacy-shape.
2. Frontend: confirmar alcance exacto de la fase 1 de pruebas SFC (`CatalogPage`, `WatchPage`, `AppHeader`).
