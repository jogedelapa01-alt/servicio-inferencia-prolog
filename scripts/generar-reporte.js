/**
 * Generador del reporte del proyecto en formato PDF.
 * Uso:  npm run reporte
 * Salida:  Reporte-Proyecto.pdf  (en la raiz del proyecto)
 */

"use strict";

const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const SALIDA = path.join(__dirname, "..", "Reporte-Proyecto-Diego-y-Miranda.pdf");

// --- Paleta y metricas -------------------------------------------------
const AZUL = "#1d4ed8";
const GRIS = "#374151";
const GRIS_CLARO = "#6b7280";
const CODIGO_BG = "#f1f5f9";

const doc = new PDFDocument({
  size: "A4",
  margins: { top: 64, bottom: 64, left: 64, right: 64 },
  info: {
    Title: "Reporte de Proyecto- Diego y Miranda - Servicio Web de Inferencia Logica",
    Author: "Proyecto de Paradigmas de Programacion",
    Subject: "Servicio web declarativo con Prolog, Node.js y Express",
  },
});
doc.pipe(fs.createWriteStream(SALIDA));

// --- Funciones auxiliares de maquetacion ------------------------------

function tituloPortada(texto) {
  doc.moveDown(6);
  doc.fillColor(AZUL).font("Helvetica-Bold").fontSize(26).text(texto, { align: "center" });
}

function subtituloPortada(texto) {
  doc.moveDown(0.6);
  doc.fillColor(GRIS_CLARO).font("Helvetica").fontSize(13).text(texto, { align: "center" });
}

function seccion(numero, texto) {
  if (doc.y > 660) doc.addPage();
  doc.moveDown(1.4);
  doc.fillColor(AZUL).font("Helvetica-Bold").fontSize(15).text(`${numero}. ${texto}`);
  const y = doc.y + 3;
  doc.moveTo(64, y).lineTo(531, y).strokeColor(AZUL).lineWidth(1).stroke();
  doc.moveDown(0.7);
}

function subseccion(texto) {
  if (doc.y > 690) doc.addPage();
  doc.moveDown(0.5);
  doc.fillColor(GRIS).font("Helvetica-Bold").fontSize(11.5).text(texto);
  doc.moveDown(0.3);
}

function parrafo(texto) {
  doc.fillColor(GRIS).font("Helvetica").fontSize(10.5).text(texto, {
    align: "justify",
    lineGap: 2.5,
  });
  doc.moveDown(0.5);
}

function vinetas(items) {
  doc.fillColor(GRIS).font("Helvetica").fontSize(10.5);
  items.forEach((item) => {
    doc.text("•  " + item, { indent: 12, align: "left", lineGap: 2 });
    doc.moveDown(0.18);
  });
  doc.moveDown(0.4);
}

function bloqueCodigo(lineas) {
  const alto = lineas.length * 12.5 + 16;
  if (doc.y + alto > 740) doc.addPage();
  const inicioY = doc.y;
  doc.rect(64, inicioY, 467, alto).fill(CODIGO_BG);
  doc.fillColor("#0f172a").font("Courier").fontSize(9);
  let y = inicioY + 8;
  lineas.forEach((linea) => {
    doc.text(linea, 74, y, { lineBreak: false });
    y += 12.5;
  });
  doc.y = inicioY + alto;
  doc.moveDown(0.7);
}

// ======================================================================
//  PORTADA
// ======================================================================

tituloPortada("Servicio Web de Inferencia Logica");
subtituloPortada("Consultas declarativas sobre una base de conocimiento Prolog");
subtituloPortada("expuesta mediante una API REST en Node.js + Express");

doc.moveDown(8);
doc.fillColor(GRIS).font("Helvetica").fontSize(11);
doc.text("Reporte de Proyecto", { align: "center" });
doc.moveDown(0.3);
doc.fillColor(GRIS_CLARO).fontSize(10);
doc.text("Materia: Paradigmas de Programacion", { align: "center" });
doc.text("Tecnologias: Prolog (Tau Prolog) - JavaScript - Node.js - Express", {
  align: "center",
});

// ======================================================================
//  1. INTRODUCCION
// ======================================================================

doc.addPage();
seccion(1, "Introduccion");

parrafo(
  "El presente proyecto consiste en el diseno e implementacion de un servicio web basado " +
    "en logica declarativa. El sistema permite ejecutar consultas sobre una base de conocimiento " +
    "escrita en Prolog a traves de una API REST desarrollada en Node.js con el framework Express."
);
parrafo(
  "El servicio funciona como un motor de inferencia simbolica: el usuario envia una consulta " +
    "logica y recibe como respuesta los resultados derivados automaticamente mediante reglas " +
    "declarativas. A diferencia de un programa imperativo tradicional, el desarrollador no describe " +
    "el procedimiento paso a paso para obtener la respuesta, sino que declara que relaciones son " +
    "verdaderas; es el propio motor logico quien deduce las conclusiones."
);
parrafo(
  "El objetivo academico es demostrar de forma practica la interaccion entre distintos paradigmas " +
    "de programacion dentro de una misma aplicacion funcional:"
);
vinetas([
  "Programacion logica: la base de conocimiento y el proceso de inferencia (Prolog).",
  "Programacion funcional: la transformacion y normalizacion de datos en JavaScript.",
  "Programacion asincrona: el modelo de ejecucion no bloqueante de Node.js.",
]);
parrafo(
  "Como caso de estudio se modela un dominio de gestion de contratos y penalizaciones: a partir " +
    "de hechos sobre plazos, pagos y montos, el sistema infiere si a un contrato le corresponde una " +
    "penalizacion, calcula su importe e identifica clientes morosos y contratos de riesgo alto."
);

// ======================================================================
//  2. PARADIGMAS DE PROGRAMACION
// ======================================================================

seccion(2, "Explicacion de los paradigmas de programacion usados");

parrafo(
  "Una de las metas centrales del proyecto es evidenciar como tres paradigmas distintos cooperan " +
    "para resolver un mismo problema. A continuacion se describe el rol de cada uno."
);

subseccion("2.1  Programacion logica (declarativa) - Prolog");
parrafo(
  "Prolog es un lenguaje declarativo basado en logica de primer orden. Un programa se compone de " +
    "hechos (afirmaciones incondicionales) y reglas (relaciones condicionales de la forma " +
    "Cabeza :- Cuerpo). El motor de inferencia resuelve las consultas mediante unificacion y " +
    "backtracking: intenta satisfacer la meta probando las clausulas disponibles y, si una via " +
    "falla, retrocede y prueba alternativas."
);
parrafo("Ejemplo tomado de la base de conocimiento del proyecto:");
bloqueCodigo([
  "vencido(C) :-",
  "    plazo_dias(C, Plazo),",
  "    dias_transcurridos(C, Transcurridos),",
  "    Transcurridos > Plazo.",
  "",
  "penalty_applicable(C) :-",
  "    vencido(C),",
  "    \\+ pago_recibido(C).",
]);
parrafo(
  "La regla no indica COMO recorrer los datos, solo declara QUE significa que una penalizacion " +
    "sea aplicable: el contrato debe estar vencido y no debe poder probarse que el pago fue " +
    "recibido (negacion por falla, operador \\+). El motor Tau Prolog se encarga del resto."
);

subseccion("2.2  Programacion funcional - JavaScript");
parrafo(
  "La capa de aplicacion en JavaScript se construye con funciones puras: dada la misma entrada " +
    "producen siempre la misma salida y no generan efectos colaterales. Esto se aplica en la " +
    "normalizacion de la consulta y en el formateo de los resultados, donde se emplean operaciones " +
    "de orden superior como map, filter y reduce en lugar de bucles con estado mutable."
);
bloqueCodigo([
  "const extraerEnlaces = (answer) =>",
  "  Object.keys(answer.links || {})",
  "    .filter((v) => !v.startsWith(\"_\"))",
  "    .reduce((acc, v) => {",
  "      acc[v] = answer.links[v].toString();",
  "      return acc;",
  "    }, {});",
]);
parrafo(
  "Las funciones se componen entre si (normalizar, resolver, formatear), favoreciendo un codigo " +
    "predecible, facil de probar y libre de estado compartido."
);

subseccion("2.3  Programacion asincrona - Node.js");
parrafo(
  "Node.js ejecuta JavaScript sobre un unico hilo apoyado en un bucle de eventos (event loop). " +
    "Las operaciones de entrada/salida no bloquean la ejecucion: mientras se espera la lectura de " +
    "un archivo o la resolucion de una consulta, el servidor puede atender otras solicitudes."
);
parrafo(
  "La API de Tau Prolog esta basada en callbacks (success, error, fail, limit). En el proyecto " +
    "cada operacion se envuelve en una Promesa y se orquesta con async/await, obteniendo un codigo " +
    "lineal y legible que sigue siendo plenamente no bloqueante:"
);
bloqueCodigo([
  "const siguienteSolucion = (session) =>",
  "  new Promise((resolve, reject) => {",
  "    session.answer({",
  "      success: (answer) => resolve({ estado: \"ok\", answer }),",
  "      fail:    () => resolve({ estado: \"fail\" }),",
  "      error:   (err) => reject(err),",
  "    });",
  "  });",
]);

// ======================================================================
//  3. ARQUITECTURA
// ======================================================================

seccion(3, "Arquitectura del sistema");

parrafo(
  "El sistema se organiza en cuatro componentes logicos que cooperan dentro de un unico servicio. " +
    "El flujo de una peticion atraviesa las capas de la siguiente manera:"
);
bloqueCodigo([
  "  Cliente HTTP  (navegador / curl / Postman)",
  "        |  POST /query  { query: \"...\" }",
  "        v",
  "  +-------------------------------------------+",
  "  |  Servidor HTTP        (Express)           |",
  "  |  - expone el endpoint /query              |",
  "  +-------------------------------------------+",
  "        |",
  "        v",
  "  +-------------------------------------------+",
  "  |  Capa funcional       (JavaScript puro)   |",
  "  |  - normaliza la consulta                  |",
  "  |  - da forma a los resultados              |",
  "  +-------------------------------------------+",
  "        |",
  "        v",
  "  +-------------------------------------------+",
  "  |  Capa asincrona       (Promesas / await)  |",
  "  |  - envuelve la API por callbacks          |",
  "  +-------------------------------------------+",
  "        |",
  "        v",
  "  +-------------------------------------------+",
  "  |  Motor de inferencia  (Tau Prolog)        |",
  "  |  - carga la base de conocimiento (.pl)    |",
  "  |  - resuelve la meta por unificacion       |",
  "  +-------------------------------------------+",
  "        |",
  "        v   respuesta JSON",
  "  Cliente HTTP",
]);

subseccion("Componentes");
vinetas([
  "Servidor HTTP (Express): recibe las peticiones y expone el endpoint /query. Traduce errores " +
    "de validacion o de inferencia a respuestas HTTP 400 con mensajes legibles.",
  "Motor de inferencia logica (Tau Prolog): biblioteca Prolog escrita en JavaScript. Crea una " +
    "sesion aislada por consulta, evalua reglas y hechos y devuelve las soluciones.",
  "Base de conocimiento (knowledge_base.pl): archivo Prolog con los hechos y reglas que definen " +
    "el dominio de contratos y penalizaciones.",
  "Capa asincrona: maneja multiples solicitudes concurrentes mediante async/await y Promesas, " +
    "sin bloquear el bucle de eventos de Node.js.",
]);

subseccion("Estructura de archivos");
bloqueCodigo([
  "WEB-proyecto/",
  "  server.js             Servidor Express + motor de inferencia",
  "  knowledge_base.pl     Base de conocimiento (hechos y reglas)",
  "  package.json          Metadatos y dependencias del proyecto",
  "  public/index.html     Cliente web de prueba",
  "  scripts/              Generador del reporte PDF",
  "  README.md             Instrucciones de instalacion y uso",
  "  Reporte-Proyecto.pdf  Este documento",
]);

subseccion("Flujo de ejecucion de una consulta");
vinetas([
  "El cliente envia una consulta logica, por ejemplo penalty_applicable(contract1).",
  "El servidor normaliza la entrada con funciones puras (capa funcional).",
  "Se lee la base de conocimiento desde disco de forma asincrona.",
  "Se inicializa una sesion Prolog y se cargan los hechos y reglas.",
  "El motor logico ejecuta la consulta y realiza la inferencia por unificacion y backtracking.",
  "El resultado se recolecta y se retorna al cliente como respuesta JSON.",
]);

// ======================================================================
//  4. EJEMPLO DE EJECUCION
// ======================================================================

seccion(4, "Ejemplo de ejecucion");

parrafo(
  "Una vez iniciado el servicio con npm start, queda disponible en http://localhost:3000. " +
    "A continuacion se muestran consultas representativas y su resultado."
);

subseccion("Ejemplo 1 - Consulta cerrada (verdadero / falso)");
parrafo("Peticion (consulta con resultado booleano):");
bloqueCodigo([
  "POST /query",
  "Content-Type: application/json",
  "",
  "{ \"query\": \"penalty_applicable(contract1).\" }",
]);
parrafo(
  "El contrato contract1 tiene un plazo de 30 dias, 45 dias transcurridos (esta vencido) y no " +
    "registra pago recibido; por lo tanto la penalizacion es aplicable. Respuesta:"
);
bloqueCodigo([
  "{",
  "  \"query\": \"penalty_applicable(contract1).\",",
  "  \"satisfacible\": true,",
  "  \"total\": 1,",
  "  \"soluciones\": [ { \"texto\": \"true\", \"enlaces\": {} } ]",
  "}",
]);

subseccion("Ejemplo 2 - Consulta con variables (multiples soluciones)");
parrafo("Peticion: que contratos estan vencidos?");
bloqueCodigo(["{ \"query\": \"vencido(X).\" }"]);
parrafo("El motor recorre todos los contratos por backtracking y devuelve cada solucion:");
bloqueCodigo([
  "{",
  "  \"query\": \"vencido(X).\",",
  "  \"satisfacible\": true,",
  "  \"total\": 2,",
  "  \"soluciones\": [",
  "    { \"texto\": \"X = contract1\", \"enlaces\": { \"X\": \"contract1\" } },",
  "    { \"texto\": \"X = contract3\", \"enlaces\": { \"X\": \"contract3\" } }",
  "  ]",
  "}",
]);

subseccion("Ejemplo 3 - Inferencia con calculo aritmetico");
parrafo("Peticion: cual es el monto de la penalizacion del contrato contract1?");
bloqueCodigo(["{ \"query\": \"monto_penalizacion(contract1, P).\" }"]);
parrafo(
  "El motor combina varias reglas: verifica la penalizacion, obtiene el monto (10000), la tasa " +
    "diaria (0.02) y los dias de atraso (45 - 30 = 15), y calcula 10000 * 0.02 * 15 = 3000."
);
bloqueCodigo([
  "{",
  "  \"query\": \"monto_penalizacion(contract1, P).\",",
  "  \"satisfacible\": true,",
  "  \"total\": 1,",
  "  \"soluciones\": [",
  "    { \"texto\": \"P = 3000.0\", \"enlaces\": { \"P\": \"3000.0\" } }",
  "  ]",
  "}",
]);

subseccion("Ejemplo 4 - Consulta no satisfacible");
parrafo(
  "Peticion: penalty_applicable(contract2). El contrato contract2 no esta vencido (60 dias de " +
    "plazo, 20 transcurridos), por lo que la consulta no puede probarse:"
);
bloqueCodigo([
  "{",
  "  \"query\": \"penalty_applicable(contract2).\",",
  "  \"satisfacible\": false,",
  "  \"total\": 0,",
  "  \"soluciones\": []",
  "}",
]);

subseccion("Prueba desde la linea de comandos");
parrafo("Con curl (multiplataforma):");
bloqueCodigo([
  "curl -X POST http://localhost:3000/query \\",
  "  -H \"Content-Type: application/json\" \\",
  "  -d \"{\\\"query\\\":\\\"cliente_moroso(C).\\\"}\"",
]);
parrafo("Con PowerShell (Windows):");
bloqueCodigo([
  "Invoke-RestMethod -Uri http://localhost:3000/query -Method Post `",
  "  -ContentType 'application/json' `",
  "  -Body '{\"query\":\"cliente_moroso(C).\"}'",
]);

// ======================================================================
//  5. CONCLUSIONES Y EXTENSIONES
// ======================================================================

seccion(5, "Conclusiones y extensiones");

subseccion("Conclusiones");
parrafo(
  "El proyecto demuestra de forma concreta que distintos paradigmas de programacion no son " +
    "excluyentes, sino complementarios. La programacion logica permitio expresar el conocimiento " +
    "del dominio de manera natural y concisa: las reglas describen relaciones, no procedimientos, " +
    "lo que facilita su lectura, verificacion y mantenimiento."
);
parrafo(
  "La programacion funcional aporto una capa de transformacion de datos predecible y libre de " +
    "efectos colaterales, mientras que el modelo asincrono de Node.js permitio integrar un motor " +
    "basado en callbacks dentro de un flujo lineal y no bloqueante, capaz de atender multiples " +
    "solicitudes concurrentes."
);
parrafo(
  "El resultado es un servicio web que actua como motor de inferencia simbolica: recibe consultas " +
    "logicas y deriva conclusiones automaticamente, separando con claridad el conocimiento del " +
    "dominio (la base Prolog) de la infraestructura que lo expone (la API REST)."
);

subseccion("Extensiones posibles");
vinetas([
  "Persistencia: almacenar hechos en una base de datos y permitir altas y bajas dinamicas, en " +
    "lugar de un archivo .pl estatico.",
  "Multiples bases de conocimiento: seleccionar el dominio mediante un parametro de la peticion.",
  "Endpoint de aserciones: permitir agregar hechos o reglas en tiempo de ejecucion (assert/retract).",
  "Cache de la base de conocimiento: cargarla una sola vez en memoria en lugar de leerla por " +
    "peticion, para mejorar el rendimiento.",
  "Autenticacion y limites de uso: proteger el endpoint y acotar la complejidad de las consultas.",
  "Explicacion de la inferencia: devolver la traza o el arbol de derivacion que justifica cada " +
    "resultado.",
  "Despliegue en la nube: publicar el servicio para que sea accesible mas alla del entorno local.",
]);

doc.moveDown(2);
doc.fillColor(GRIS_CLARO).font("Helvetica-Oblique").fontSize(9);
doc.text(
  "Documento generado automaticamente con el script scripts/generar-reporte.js (npm run reporte).",
  { align: "center" }
);

doc.end();
console.log("Reporte PDF generado en: " + SALIDA);
