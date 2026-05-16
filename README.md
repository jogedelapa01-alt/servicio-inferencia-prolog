# Servicio Web de Inferencia Lógica (Prolog)

Servicio web basado en **lógica declarativa** que ejecuta consultas sobre una base
de conocimiento escrita en **Prolog** a través de una **API REST** desarrollada en
**Node.js + Express**. El sistema actúa como un motor de inferencia simbólica: el
cliente envía consultas lógicas y recibe resultados derivados automáticamente
mediante reglas declarativas.

El proyecto integra tres paradigmas de programación:

| Paradigma | Dónde se aplica |
|-----------|-----------------|
| **Lógico / declarativo** | Base de conocimiento y motor de inferencia (Prolog / Tau Prolog) |
| **Funcional** | Normalización y formateo de datos en JavaScript (funciones puras) |
| **Asíncrono** | Modelo no bloqueante de Node.js (`async/await` + Promesas) |

---

## Requisitos

- **Node.js 18 o superior** (probado con Node.js 24).
- npm (incluido con Node.js).

Verifica tu instalación:

```bash
node --version
npm --version
```

---

## Instalación local

1. Clona o descarga este proyecto y sitúate en la carpeta del proyecto:

   ```bash
   cd WEB-proyecto
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

   Esto descarga `express` y `tau-prolog` (motor Prolog), además de `pdfkit`
   (usado solo para generar el reporte PDF).

---

## Ejecución

Inicia el servicio:

```bash
npm start
```

Si todo es correcto verás en consola:

```
============================================================
  Servicio web de inferencia logica (Prolog) en ejecucion
  URL        : http://localhost:3000
  Endpoint   : POST http://localhost:3000/query
  Cliente web: http://localhost:3000
============================================================
```

El puerto se puede cambiar con la variable de entorno `PORT`
(por ejemplo `PORT=8080 npm start`).

### Cliente web de prueba

Abre **http://localhost:3000** en el navegador para usar una interfaz simple
con consultas de ejemplo predefinidas.

---

## Ejemplo de uso

Un recorrido completo, paso a paso:

**1.** En una terminal, inicia el servidor:

```bash
npm start
```

**2.** En **otra** terminal, envía una consulta. Por ejemplo, "¿qué contratos
están vencidos?":

```powershell
Invoke-RestMethod -Uri http://localhost:3000/query -Method Post `
  -ContentType 'application/json' `
  -Body '{"query":"vencido(X)."}'
```

**3.** El servidor infiere la respuesta y devuelve este JSON:

```json
{
  "query": "vencido(X).",
  "satisfacible": true,
  "total": 2,
  "soluciones": [
    { "texto": "X = contract1", "enlaces": { "X": "contract1" } },
    { "texto": "X = contract3", "enlaces": { "X": "contract3" } }
  ]
}
```

El motor recorrió la base de conocimiento y dedujo que `contract1` y
`contract3` superan su plazo. Para una consulta cerrada como
`penalty_applicable(contract1).` la respuesta sería `satisfacible: true` con
una sola solución `"texto": "true"`; si la consulta no se puede probar,
`satisfacible: false` y `soluciones: []`.

> Más rápido aún: abre `http://localhost:3000/query?q=vencido(X).` directamente
> en el navegador.

---

## Uso de la API

### `POST /query`

Recibe la consulta lógica en el cuerpo JSON.

**Petición:**

```json
{ "query": "penalty_applicable(contract1)." }
```

**Respuesta:**

```json
{
  "query": "penalty_applicable(contract1).",
  "satisfacible": true,
  "total": 1,
  "soluciones": [{ "texto": "true", "enlaces": {} }]
}
```

Campos de la respuesta:

- `satisfacible`: `true` si la consulta tiene al menos una solución.
- `total`: número de soluciones encontradas.
- `soluciones`: lista de resultados; cada uno con su `texto` legible y los
  `enlaces` (asignaciones de variables).

### `GET /query?q=<consulta>`

Variante para pruebas rápidas desde el navegador.

### `GET /health`

Sonda de estado del servicio.

### `GET /api`

Información del servicio y ejemplos de consultas.

---

## Ejemplos de consultas

> En PowerShell el carácter de continuación de línea es `` ` `` (backtick).

**curl (multiplataforma):**

```bash
curl -X POST http://localhost:3000/query ^
  -H "Content-Type: application/json" ^
  -d "{\"query\":\"vencido(X).\"}"
```

**PowerShell (Windows):**

```powershell
Invoke-RestMethod -Uri http://localhost:3000/query -Method Post `
  -ContentType 'application/json' `
  -Body '{"query":"monto_penalizacion(contract1, P)."}'
```

Consultas disponibles sobre la base de conocimiento incluida:

| Consulta | Significado |
|----------|-------------|
| `penalty_applicable(contract1).` | ¿Le aplica penalización al contrato 1? |
| `vencido(X).` | ¿Qué contratos están vencidos? |
| `dias_atraso(contract1, D).` | Días de atraso de un contrato |
| `monto_penalizacion(contract1, P).` | Importe de la penalización |
| `cliente_moroso(C).` | Clientes con algún contrato penalizado |
| `en_regla(X).` | Contratos sin penalización |
| `riesgo_alto(C).` | Contratos con penalización mayor a 500 |

---

## Estructura del proyecto

```
WEB-proyecto/
├── server.js              Servidor Express + motor de inferencia
├── knowledge_base.pl      Base de conocimiento Prolog (hechos y reglas)
├── package.json           Metadatos y dependencias
├── public/
│   └── index.html         Cliente web de prueba
├── scripts/
│   └── generar-reporte.js Generador del reporte PDF
├── README.md              Este archivo
└── Reporte-Proyecto.pdf   Reporte del proyecto
```

---

## Base de conocimiento

El dominio modelado es la **gestión de contratos y penalizaciones**
(`knowledge_base.pl`):

- **Hechos:** contratos, clientes, plazos, días transcurridos, pagos y montos.
- **Reglas:** un contrato está `vencido` si supera su plazo; se le aplica
  penalización (`penalty_applicable`) si está vencido y no se recibió el pago;
  el `monto_penalizacion` se calcula con `monto × tasa × días de atraso`.

Puedes editar `knowledge_base.pl` para añadir hechos o reglas; los cambios se
toman en la siguiente consulta sin reiniciar el servidor.

---

## Generar el reporte PDF

El reporte del proyecto (`Reporte-Proyecto.pdf`) se genera con:

```bash
npm run reporte
```

Contiene: introducción, explicación de los paradigmas usados, arquitectura,
ejemplos de ejecución y conclusiones con extensiones.

---

## Licencia

MIT.
