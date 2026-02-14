# TODO - Auditoria tecnica y GAP UI/UX (YouTube-like)

Fecha de auditoria: 2026-02-14
Iteracion actual: 3

## 1) Estado por tarea

### Clean Architecture / DDD / SOLID
- [Hecha][Alta][T-001] Corregir dependencia invalida `application -> features` para `SubtitleStatus`.
  - Estado: contrato movido a `src/domain/subtitle.ts`.
  - Impacto: capa de aplicacion ahora depende de dominio, no de UI.
- [Pendiente][Media][T-002] Separar `videoGateway` (infra/http) de reglas legacy y fallback a mocks en servicios especializados.
  - Dependencias: ninguna.
  - Riesgo actual: alto acoplamiento de responsabilidades en un modulo.
- [Pendiente][Media][T-003] Introducir puertos para persistencia de personalizacion (`my list`, `continue watching`) en capa `application`.
  - Dependencias: T-002 opcional.
  - Riesgo actual: store de UI mezcla UI + persistencia.

### Buenas practicas Vue + TypeScript
- [Hecha][Alta][T-004] Corregir semantica visual de estados en `StatusBox` (`loading=info`, `error=danger`).
  - Estado: actualizado en `src/components/StatusBox.vue`.
- [Pendiente][Media][T-005] Extraer composables de pagina (`CatalogPage`, `WatchPage`) para reducir logica en componentes de vista.
  - Dependencias: ninguna.
- [Pendiente][Media][T-006] Agregar pruebas de componentes UI criticos (header, cards, estados, toolbar, player actions).
  - Dependencias: T-005 recomendable.

### UI/UX GAP contra objetivo YouTube
- [Hecha][Alta][T-007] Alinear metadatos base del shell (`lang=es`, titulo app).
  - Estado: actualizado en `index.html`.
- [Hecha][Alta][T-008] Definir direccion visual objetivo.
  - Decidido por producto: replica cercana a YouTube + tema claro por defecto.
- [Bloqueada][Media][T-009] Definir arquitectura de navegacion (sidebar persistente, top search global, filtros por chips).
  - Resuelto parcialmente: se implemento busqueda global en header + sincronizacion via query `q`.
  - Falta exactamente definir:
    1. modelo de home (`feed unico` vs `rieles por categoria`).
    2. alcance de sidebar (`completa` vs `minima`).
- [Hecha][Alta][T-010] Definir layout de watch page tipo YouTube.
  - Decidido por producto: player principal + recomendados a la derecha (desktop) y debajo (mobile).
- [Hecha][Alta][T-011] Implementar acciones sociales mock (`Like`, `Share`, `Subscribe`) en watch page.
  - Estado: implementado con store dedicado + persistencia local + tests.
- [Pendiente][Media][T-012] Implementar skeletons y microinteracciones de foco/hover coherentes con look YouTube.
  - Dependencias: T-009 (bloqueada).
- [Pendiente][Media][T-013] Auditoria de accesibilidad (teclado, foco visible, contraste, labels ARIA).
  - Dependencias: T-009, T-011, T-012.

## 2) Orden de ejecucion sugerido
1. T-002
2. T-003
3. T-005
4. T-006
5. T-009 (desbloquear decisiones de producto)
6. T-012
7. T-013

## 3) Cambios aplicados en iteraciones previas
1. Se elimino el acoplamiento de capas para `SubtitleStatus`.
2. Se corrigio semantica visual en `StatusBox`.
3. Se alineo shell base (`index.html`) con idioma y branding de la app.

## 4) Preguntas abiertas (bloqueantes actuales)
1. Home: quieres feed unico vertical estilo YouTube o mantener rieles por categoria?
2. Sidebar: quieres version completa (Inicio, Shorts, Suscripciones, Biblioteca, Historial) o minima para alcance local?

## 5) Provisional (hasta resolver preguntas abiertas)
- Supuesto provisional A: home en feed unico vertical.
- Supuesto provisional B: sidebar completa pero con secciones mock.
- Cambios seguros aplicados: busqueda global en header, sincronizacion de query `q` con catalogo, acciones sociales mock en `/watch`.
