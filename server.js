/**
 * ============================================================
 *  SERVICIO WEB DE INFERENCIA LOGICA
 * ============================================================
 *  Motor de inferencia simbolica expuesto como API REST.
 *
 *  El sistema integra tres paradigmas de programacion:
 *
 *    - LOGICO / DECLARATIVO : base de conocimiento en Prolog
 *                             evaluada por Tau Prolog.
 *    - FUNCIONAL            : transformacion pura de datos en
 *                             JavaScript (map / filter / reduce,
 *                             funciones sin efectos colaterales).
 *    - ASINCRONO            : modelo no bloqueante de Node.js;
 *                             la API por callbacks de Tau Prolog
 *                             se envuelve en Promesas + async/await.
 * ============================================================
 */

"use strict";

const express = require("express");
const fs = require("fs");
const path = require("path");
const pl = require("tau-prolog");

// ----------------------------------------------------------------
//  Configuracion
// ----------------------------------------------------------------

const PUERTO = process.env.PORT || 3000;
const RUTA_KB = path.join(__dirname, "knowledge_base.pl");
const LIMITE_SOLUCIONES = 50; // tope de respuestas devueltas por consulta
const LIMITE_INFERENCIA = 100000; // tope de pasos de resolucion de Tau Prolog


// ================================================================
//  CAPA FUNCIONAL
//  Funciones puras: misma entrada -> misma salida, sin efectos
//  colaterales. Se encargan de normalizar y dar forma a los datos.
// ================================================================

/**
 * Normaliza la consulta recibida del cliente:
 *  - valida que sea texto no vacio,
 *  - elimina espacios sobrantes,
 *  - garantiza que termine en "." (sintaxis Prolog).
 */
const normalizarConsulta = (entrada) => {
  if (typeof entrada !== "string") {
    throw new Error("La consulta debe ser una cadena de texto (campo 'query').");
  }
  const limpia = entrada.trim();
  if (limpia.length === 0) {
    throw new Error("La consulta no puede estar vacia.");
  }
  return limpia.endsWith(".") ? limpia : `${limpia}.`;
};

/**
 * Extrae las asignaciones de variables (X = valor) de una respuesta
 * Prolog y las devuelve como objeto plano. Se descartan las
 * variables internas generadas por el motor (prefijo "_").
 */
const extraerEnlaces = (answer) =>
  Object.keys(answer.links || {})
    .filter((variable) => !variable.startsWith("_"))
    .reduce((acumulado, variable) => {
      acumulado[variable] = answer.links[variable].toString();
      return acumulado;
    }, {});

/**
 * Da forma a una solucion: texto legible + asignaciones estructuradas.
 */
const formatearRespuesta = (answer) => ({
  texto: pl.format_answer(answer),
  enlaces: extraerEnlaces(answer),
});


// ================================================================
//  CAPA ASINCRONA
//  Tau Prolog expone su API mediante callbacks (success / error /
//  fail / limit). Aqui se envuelve cada operacion en una Promesa
//  para poder orquestarla con async/await de forma no bloqueante.
// ================================================================

/** Carga (consulta) el programa Prolog en una sesion. */
const cargarBaseConocimiento = (session, programa) =>
  new Promise((resolve, reject) => {
    session.consult(programa, {
      success: () => resolve(),
      error: (err) =>
        reject(new Error("No se pudo cargar la base de conocimiento: " + pl.format_answer(err))),
    });
  });

/** Plantea la meta (consulta logica) sobre la sesion. */
const plantearMeta = (session, meta) =>
  new Promise((resolve, reject) => {
    session.query(meta, {
      success: () => resolve(),
      error: (err) =>
        reject(new Error("Consulta logica invalida: " + pl.format_answer(err))),
    });
  });

/** Solicita la siguiente solucion al motor de inferencia. */
const siguienteSolucion = (session) =>
  new Promise((resolve, reject) => {
    session.answer({
      success: (answer) => resolve({ estado: "ok", answer }),
      fail: () => resolve({ estado: "fail" }),
      limit: () => resolve({ estado: "limit" }),
      error: (err) =>
        reject(new Error("Error durante la inferencia: " + pl.format_answer(err))),
    });
  });

/**
 * Resuelve una consulta de principio a fin:
 *  1. Lee la base de conocimiento del disco (asincrono).
 *  2. Crea una sesion Prolog aislada.
 *  3. Carga hechos y reglas.
 *  4. Plantea la meta y recolecta todas las soluciones.
 */
async function resolverConsulta(metaNormalizada) {
  const programa = await fs.promises.readFile(RUTA_KB, "utf8");
  const session = pl.create(LIMITE_INFERENCIA);

  await cargarBaseConocimiento(session, programa);
  await plantearMeta(session, metaNormalizada);

  const soluciones = [];
  while (soluciones.length < LIMITE_SOLUCIONES) {
    const resultado = await siguienteSolucion(session);
    if (resultado.estado !== "ok") break; // "fail" (no hay mas) o "limit"
    soluciones.push(formatearRespuesta(resultado.answer));
  }
  return soluciones;
}


// ================================================================
//  CAPA HTTP  (Express)
// ================================================================

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/**
 * Manejador comun para POST y GET: normaliza la entrada, ejecuta la
 * inferencia y responde en JSON. Cualquier error de validacion o de
 * inferencia se traduce a una respuesta 400 con mensaje legible.
 */
async function manejarConsulta(entradaCruda, res) {
  try {
    const meta = normalizarConsulta(entradaCruda);
    const soluciones = await resolverConsulta(meta);
    res.json({
      query: meta,
      satisfacible: soluciones.length > 0,
      total: soluciones.length,
      soluciones,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

// Endpoint principal: recibe la consulta en el cuerpo JSON { "query": "..." }
app.post("/query", (req, res) => manejarConsulta(req.body && req.body.query, res));

// Variante GET para pruebas rapidas:  /query?q=penalty_applicable(contract1).
app.get("/query", (req, res) => manejarConsulta(req.query.q, res));

// Sonda de salud del servicio.
app.get("/health", (_req, res) => {
  res.json({ estado: "activo", servicio: "motor-inferencia-prolog" });
});

// Informacion del servicio.
app.get("/api", (_req, res) => {
  res.json({
    servicio: "Servicio web de inferencia logica (Prolog)",
    endpoints: {
      "POST /query": "Cuerpo JSON { query: '<meta Prolog>' }",
      "GET /query": "Parametro ?q=<meta Prolog>",
      "GET /health": "Estado del servicio",
    },
    ejemplos: [
      "penalty_applicable(contract1).",
      "vencido(X).",
      "monto_penalizacion(contract1, P).",
      "cliente_moroso(Cliente).",
    ],
  });
});

app.listen(PUERTO, () => {
  console.log("============================================================");
  console.log("  Servicio web de inferencia logica (Prolog) en ejecucion");
  console.log(`  URL        : http://localhost:${PUERTO}`);
  console.log(`  Endpoint   : POST http://localhost:${PUERTO}/query`);
  console.log(`  Cliente web: http://localhost:${PUERTO}`);
  console.log("============================================================");
});
