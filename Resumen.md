# Resumen del Código

Explicación sintetizada de qué hace cada parte del proyecto.

---

## Visión general

El proyecto es un **servicio web de inferencia lógica**: el cliente envía una
consulta Prolog por HTTP y el servidor devuelve los resultados que el motor
deduce a partir de una base de conocimiento. Integra tres paradigmas:

- **Lógico** → la base de conocimiento (`knowledge_base.pl`).
- **Funcional** → la transformación de datos en JavaScript (funciones puras).
- **Asíncrono** → el modelo no bloqueante de Node.js (`async/await` + Promesas).

---

## `knowledge_base.pl` — Base de conocimiento (Prolog)

Define el dominio: **gestión de contratos y penalizaciones**.

### Hechos (afirmaciones incondicionales)

| Hecho | Significado |
|-------|-------------|
| `contrato(Id)` | Existe un contrato. |
| `cliente(Id, Nombre)` | Cliente dueño del contrato. |
| `plazo_dias(Id, Dias)` | Días acordados de plazo. |
| `dias_transcurridos(Id, Dias)` | Días reales transcurridos. |
| `pago_recibido(Id)` | Solo se afirma si el pago llegó. |
| `monto(Id, Cantidad)` | Importe del contrato. |
| `tasa_penalizacion(0.02)` | Tasa diaria global del sistema. |

### Reglas (relaciones condicionales `Cabeza :- Cuerpo`)

| Regla | Qué deduce |
|-------|-----------|
| `vencido(C)` | El contrato superó su plazo. |
| `dias_atraso(C, A)` | Días de atraso = transcurridos − plazo. |
| `penalty_applicable(C)` | Está vencido **y** no se probó el pago (`\+`). |
| `monto_penalizacion(C, P)` | `P = monto × tasa × días de atraso`. |
| `en_regla(C)` | Contrato sin penalización. |
| `cliente_moroso(N)` | Cliente con al menos un contrato penalizado. |
| `riesgo_alto(C)` | Penalización mayor a 500. |

> El archivo **declara qué es verdadero**, no cómo calcularlo. El motor Tau
> Prolog resuelve por **unificación** y **backtracking** (prueba alternativas y
> retrocede si una vía falla).

---

## `server.js` — Servidor y motor de inferencia

El archivo se organiza en cuatro bloques.

### 1. Configuración

Constantes del servicio: puerto (`PORT` o `3000`), ruta de la base de
conocimiento, tope de soluciones devueltas y tope de pasos de inferencia.

### 2. Capa funcional (funciones puras)

Misma entrada → misma salida, sin efectos colaterales.

| Función | Qué hace |
|---------|----------|
| `normalizarConsulta(entrada)` | Valida que sea texto no vacío, recorta espacios y añade el `.` final si falta. |
| `extraerEnlaces(answer)` | Con `filter` + `reduce`, convierte las asignaciones de variables (`X = valor`) en un objeto plano; descarta variables internas (`_`). |
| `formatearRespuesta(answer)` | Arma cada solución: `texto` legible + `enlaces` estructurados. |

### 3. Capa asíncrona (callbacks → Promesas)

Tau Prolog usa callbacks (`success`, `error`, `fail`, `limit`). Cada operación
se envuelve en una **Promesa** para poder usar `async/await`.

| Función | Qué hace |
|---------|----------|
| `cargarBaseConocimiento(session, programa)` | Carga (`consult`) los hechos y reglas en la sesión. |
| `plantearMeta(session, meta)` | Registra la consulta lógica a resolver. |
| `siguienteSolucion(session)` | Pide al motor la siguiente solución (`ok` / `fail` / `limit`). |
| `resolverConsulta(meta)` | Orquesta todo: lee el `.pl`, crea la sesión, carga la base, plantea la meta y recolecta **todas** las soluciones en un bucle. |

### 4. Capa HTTP (Express)

| Elemento | Qué hace |
|----------|----------|
| `express.json()` | Permite leer el cuerpo JSON de las peticiones. |
| `express.static("public")` | Sirve el cliente web de prueba. |
| `manejarConsulta(entrada, res)` | Manejador común: normaliza → resuelve → responde JSON. Los errores se traducen a HTTP `400`. |
| `POST /query` | Endpoint principal; recibe `{ "query": "..." }`. |
| `GET /query?q=...` | Variante rápida para el navegador. |
| `GET /health` | Estado del servicio. |
| `GET /api` | Información y ejemplos de consultas. |
| `app.listen(PUERTO)` | Arranca el servidor e imprime las URLs. |

**Respuesta del endpoint:**

```json
{
  "query": "penalty_applicable(contract1).",
  "satisfacible": true,
  "total": 1,
  "soluciones": [{ "texto": "true", "enlaces": {} }]
}
```

---

## `public/index.html` — Cliente web de prueba

Interfaz simple servida en `http://localhost:3000`.

- Un `textarea` para escribir la consulta y botones de ejemplo predefinidos.
- La función `ejecutar()` envía la consulta a `POST /query` con `fetch`.
- Muestra la respuesta JSON formateada e indica en color si la consulta es
  **satisfacible** (verde) o no / con error (rojo).

---

## `scripts/generar-reporte.js` — Generador del PDF

Script que crea `Reporte-Proyecto.pdf` con la librería **pdfkit**.

- Funciones auxiliares de maquetación: `seccion`, `subseccion`, `parrafo`,
  `vinetas`, `bloqueCodigo`, etc.
- Construye el documento con portada y 5 secciones: introducción, paradigmas,
  arquitectura, ejemplos de ejecución y conclusiones.
- Se ejecuta con `npm run reporte`.

---

## `package.json` — Configuración del proyecto

| Script | Acción |
|--------|--------|
| `npm start` | Inicia el servidor (`node server.js`). |
| `npm run dev` | Igual que `start`. |
| `npm run reporte` | Genera el reporte PDF. |

**Dependencias:** `express` (servidor HTTP) y `tau-prolog` (motor de inferencia).
**Dependencia de desarrollo:** `pdfkit` (solo para generar el PDF).

---

## Flujo completo de una consulta

```
Cliente HTTP
   │  POST /query  { query: "penalty_applicable(contract1)." }
   ▼
Express  ──►  manejarConsulta()
   │
   ▼
Capa funcional  ──►  normalizarConsulta()   (valida y limpia)
   │
   ▼
Capa asíncrona  ──►  resolverConsulta()
   │     1. lee knowledge_base.pl
   │     2. crea la sesión Prolog
   │     3. carga hechos y reglas
   │     4. plantea la meta
   ▼
Tau Prolog  ──►  inferencia (unificación + backtracking)
   │
   ▼
Capa funcional  ──►  formatearRespuesta()   (da forma al resultado)
   │
   ▼
Cliente HTTP  ◄──  respuesta JSON
```
