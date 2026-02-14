# FE-BE Communication (As-Is -> To-Be)

Fecha: 2026-02-14  
Alcance: SPA Vue 3 + TS (`/`, `/watch`) con backend actual y compatibilidad legacy.

## 1) Estado actual (As-Is)

### 1.1 Endpoints y flujos usados hoy por Frontend
1. Catalogo principal
   - `GET /api/catalog`
   - Uso: feed de home.
2. Detalle de watch
   - `GET /api/watch?v=<videoId>`
   - Uso: reproductor y relacionados.
3. Fallback legacy (cuando API moderna falla o queda en modo legacy)
   - `GET /search` (catalogo legacy)
   - `GET /stream?v=<videoId>` (video legacy)
   - `GET /subtitles/<videoId>` (subtitulos legacy/canonicos)
4. Verificacion de subtitulos
   - Frontend hace `fetch(subtitleUrl)` directo para estado (`available`, `missing`, `empty`, `error`).

Evidencia tecnica:
- `src/services/videoGateway.ts`
- `src/services/videoGatewayLegacy.ts`
- `src/services/subtitles.ts`
- `vite.config.ts` (proxy en dev)

### 1.2 Contratos en uso hoy
1. Contrato esperado para `/api/catalog`: `VideoCatalog`.
2. Contrato esperado para `/api/watch`: `WatchDetails`.
3. Compatibilidad activa adicional para `/api/watch`:
   - Acepta payload legacy-shape (`videoId`, `relatedVideos`) y lo normaliza.
4. Para MKV:
   - Frontend fuerza `subtitleUrl` canonico `/subtitles/<videoId>.mkv`.

Evidencia tecnica:
- `src/domain/video.ts`
- `src/services/videoGateway.ts`
- `src/services/videoGatewayLegacy.ts`
- `src/services/videoGateway.test.ts`

### 1.3 Auth, errores, timeouts, retries, versionado
1. Auth:
   - No hay manejo explicito de auth en cliente (sin token refresh/interceptor dedicado).
2. Errores:
   - Non-2xx -> `HttpRequestError`.
   - Abort timeout -> `TimeoutRequestError`.
   - Fallo de red -> `NetworkRequestError`.
3. Timeouts:
   - General: `5000ms`.
   - Watch: `15000ms`.
4. Retries:
   - No hay retry automatico con backoff para una misma URL moderna.
   - Si falla moderna, se conmuta a legacy segun reglas de `apiMode`.
5. Versionado:
   - No hay versionado explicito de contrato (`v1`, header de version, etc.).
   - Existe compatibilidad dual en frontend para `/api/watch`.

Evidencia tecnica:
- `src/config.ts`
- `src/services/videoGatewayHttp.ts`
- `src/services/videoGateway.ts`

## 2) Problemas observables hoy (con evidencia)

1. Contrato `/api/watch` no estable (dual-shape en produccion real).
   - Impacto: mas complejidad en frontend y riesgo de regresion.
   - Evidencia: normalizacion de `videoId`/`relatedVideos` en `src/services/videoGateway.ts`; caso de prueba en `src/services/videoGateway.test.ts`.

2. Conmutacion sticky a legacy dentro de sesion.
   - Impacto: tras 404/timeout, frontend puede dejar de intentar endpoint moderno en esa sesion, incluso si backend se recupera.
   - Evidencia: `apiMode` en `src/services/videoGateway.ts`; pruebas "skips modern..." y "switches to legacy watch mode..." en `src/services/videoGateway.test.ts`.

3. Divergencia de subtitulos MKV entre backend y comportamiento final de frontend.
   - Impacto: backend puede enviar `subtitleUrl`, pero frontend lo sobrescribe para MKV.
   - Evidencia: `withDerivedSubtitleUrl` en `src/services/videoGatewayLegacy.ts`; prueba de regresion correspondiente.

4. Ausencia de envelope de error estandarizado FE/BE.
   - Impacto: UI recibe mensajes menos accionables y poca trazabilidad entre cliente y servidor.
   - Evidencia: mapeo local de errores en `src/services/videoGatewayHttp.ts` + `toErrorMessage`.

5. Sin estrategia de retry/backoff para fallas transientes.
   - Impacto: mayor probabilidad de error visible al usuario ante inestabilidad corta de red.
   - Evidencia: no existe retry en `src/services/videoGatewayHttp.ts` ni en `src/services/videoGateway.ts`.

## 3) Objetivo esperado (To-Be)

1. Contrato de API versionado y unico para `catalog` y `watch`.
2. Envelope de errores consistente con `code`, `message`, `requestId`, `details`.
3. Politica de subtitulos explicita en contrato (no inferida por extension).
4. Estrategia de transicion legacy -> moderno con fecha de corte.
5. Observabilidad compartida FE/BE (correlacion por `requestId` y codigos funcionales).

## 4) Acciones concretas para Backend

1. Publicar especificacion versionada (ejemplo: `/api/v1/catalog`, `/api/v1/watch`) o version por header documentada.
2. Unificar `/api/watch` para devolver siempre:
   - `id`, `title`, `videoUrl`, `extension`, `related[]` tipado.
3. Definir contrato de subtitulos:
   - `subtitleUrl` estable + `subtitleStatus`/`subtitleKind` (opcional) para evitar reglas implicitas por extension.
4. Estandarizar errores:
   - `status`, `code`, `message`, `requestId`, `retryable`, `details`.
5. Entregar plan de deprecacion del legacy-shape con fecha concreta.
6. Documentar SLA de respuesta y presupuesto de timeout recomendado para FE.
7. Confirmar estrategia de auth (si aplica) antes de introducir cambios incompatibles.

## 5) Acciones concretas para Frontend (dentro de lo razonable)

1. Mantener adaptador dual actual hasta fecha de deprecacion acordada.
2. Agregar pruebas de contrato por fixture para:
   - shape moderno,
   - shape legacy,
   - errores normalizados.
3. Unificar mensajes de error para UX consistente segun categorias (`http`, `timeout`, `network`, `contract`).
4. Usar `requestId` en logs cliente cuando backend lo entregue.
5. Preparar un switch de salida de legacy sin refactor mayor (feature flag/env toggle).
6. Evaluar retry liviano para casos `network/timeout` no destructivos (1 intento adicional maximo) cuando no rompa UX.

## 6) Riesgos y dependencias

1. Riesgo de migracion incompleta entre nodos backend:
   - Dependencia: fecha y plan de rollout coordinado.
2. Riesgo de incompatibilidad de subtitulos MKV:
   - Dependencia: contrato explicito de subtitulos y pipeline backend estable.
3. Riesgo de ruido de errores en UI:
   - Dependencia: envelope de error compartido y codigos consistentes.
4. Riesgo de introducir auth sin contrato previo:
   - Dependencia: definicion de mecanismo (cookie/header/token), CORS y expiracion.

## 7) Checklist de coordinacion FE/BE para proxima iteracion

1. Backend confirma formato final de `/api/watch` y fecha de retiro de legacy-shape.
2. Backend confirma contrato de subtitulos para MKV.
3. Frontend agrega pruebas SFC criticas y pruebas de contrato en gateway.
4. Ambos equipos acuerdan convencion de errores y trazabilidad por `requestId`.
