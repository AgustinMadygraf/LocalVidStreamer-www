# TODO - Auditoria tecnica y GAP UI/UX (YouTube-like)

Fecha de auditoria: 2026-02-14
Iteracion actual: 5

## 1) Certezas existentes
1. La app apunta a una replica cercana a YouTube.
2. El tema visual por defecto es claro estilo YouTube.
3. En `/watch` la columna de recomendados va a la derecha en desktop y debajo en mobile.
4. Las acciones sociales (`Like`, `Share`, `Subscribe`) son mock y ya estan implementadas.
5. `T-001`, `T-004`, `T-007`, `T-008`, `T-010` y `T-011` estan cerradas.
6. Hay cobertura global baja en lineas/statements (~38%), aunque funciones y ramas estan mejor cubiertas.

## 2) Nuevas certezas (recomendacion final)
1. `T-002`: el fallback a `mockData` debe quedar habilitado solo en `development/test`; en `production` se debe fallar con error explicito.
2. `T-003`: el primer alcance del puerto de persistencia cubre solo `my list` + `continue watching`; `watchEngagement` entra en fase 2.
3. `T-006`: se recomienda actualizar Vitest a una version compatible con Vite 6 antes de introducir tests de componentes `.vue`.
4. `T-009`: la home objetivo debe ser feed unico (estilo YouTube), no rieles por categoria.
5. `T-009`: la navegacion objetivo debe incluir sidebar completa (Inicio, Shorts, Suscripciones, Biblioteca, Historial), con secciones mock donde aplique.

## 3) Evaluacion de opciones (ventajas y desventajas)

### Q1 - Fallback a mocks en `production` vs solo `development/test`
- Opcion A: mantener mocks en `production`.
  - Ventajas: UX no se corta si backend falla.
  - Desventajas: oculta incidentes reales, dificulta monitoreo y puede mostrar datos ficticios en entorno real.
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
- [En progreso][Alta][T-002] Separar `videoGateway` (infra/http) de reglas legacy y fallback a mocks en servicios especializados.
  - Avance aplicado: modulo HTTP extraido a `src/services/videoGatewayHttp.ts`.
  - Falta: extraer mapeos/reglas legacy y aplicar politica de fallback por entorno.
- [En progreso][Alta][T-003] Introducir puertos para persistencia de personalizacion.
  - Avance aplicado: tipos en `src/domain/personalization.ts` + puerto `src/application/ports/personalizationRepository.ts`.
  - Falta: conectar store al puerto y desacoplar `localStorage` directo.

### Buenas practicas Vue + TypeScript
- [Hecha][Alta][T-004] Corregir semantica visual de estados en `StatusBox`.
- [En progreso][Media][T-005] Extraer composables de pagina (`CatalogPage`, `WatchPage`).
  - Avance aplicado: `src/features/catalog/useCatalogSearchSync.ts`.
  - Falta: extraer logica equivalente en `WatchPage`.
- [Pendiente][Alta][T-006] Agregar pruebas de componentes UI criticos.
  - Precondicion: upgrade Vitest compatible con Vite 6.

### UI/UX GAP contra objetivo YouTube
- [Hecha][Alta][T-007] Alinear metadatos base del shell (`lang=es`, titulo app).
- [Hecha][Alta][T-008] Definir direccion visual objetivo.
- [Pendiente][Alta][T-009] Implementar arquitectura de navegacion (feed unico + sidebar completa + chips globales).
- [Hecha][Alta][T-010] Definir layout de watch page tipo YouTube.
- [Hecha][Alta][T-011] Implementar acciones sociales mock en watch page.
- [Pendiente][Media][T-012] Implementar skeletons y microinteracciones de foco/hover.
  - Dependencia: T-009.
- [Pendiente][Media][T-013] Auditoria de accesibilidad (teclado, foco visible, contraste, labels ARIA).
  - Dependencias: T-009, T-011, T-012.

## 5) Orden de ejecucion sugerido
1. T-009
2. T-012
3. T-013
4. T-002
5. T-003
6. T-005
7. T-006

## 6) Cambios aplicados (iteraciones previas)
1. Se elimino el acoplamiento de capas para `SubtitleStatus`.
2. Se corrigio semantica visual en `StatusBox`.
3. Se alineo shell base (`index.html`) con idioma y branding.
4. Se implementaron acciones sociales mock persistentes en `WatchPage`.
5. Se extrajo capa HTTP de `videoGateway` a modulo dedicado.
6. Se movieron tipos de personalizacion a dominio y se agrego puerto de aplicacion.
7. Se extrajo sincronizacion de busqueda de catalogo a composable.
8. Se agrego `test:coverage` para estandarizar medicion de cobertura.

## 7) Preguntas abiertas
- Ninguna bloqueante. Las decisiones anteriores quedan fijadas como base de ejecucion.
