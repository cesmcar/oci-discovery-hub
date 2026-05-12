import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = "outputs/oci-success-criteria";
const outputFile = `${outputDir}/Plantilla_Criterios_Exito_POC_P2P_Oracle.xlsx`;
const logoFile = "outputs/oci-discovery/oracle-logo/Oracle logo.png";

const workbook = Workbook.create();

const theme = {
  oracleRed: "#C74634",
  oracleBlack: "#161513",
  oracleGray: "#F5F4F2",
  oracleWarmGray: "#E5E1DD",
  oracleDarkGray: "#312D2A",
  slate: "#475569",
  green: "#16A34A",
  amber: "#D97706",
  red: "#DC2626",
  lightGreen: "#DCFCE7",
  lightAmber: "#FEF3C7",
  lightRed: "#FEE2E2",
  white: "#FFFFFF",
};

let oracleLogoDataUrl = null;
try {
  const logoBytes = await fs.readFile(logoFile);
  oracleLogoDataUrl = `data:image/png;base64,${logoBytes.toString("base64")}`;
} catch {
  oracleLogoDataUrl = null;
}

const catalogs = {
  tipoPrueba: ["POC", "P2P", "Piloto", "MVP", "Benchmark", "DR Drill", "Validacion tecnica", "Otro"],
  categoria: [
    "Arquitectura",
    "Compute",
    "Base de datos",
    "Red y conectividad",
    "Seguridad",
    "Rendimiento",
    "Alta disponibilidad",
    "Disaster Recovery",
    "Observabilidad",
    "Operaciones",
    "Costos",
    "Migracion",
    "Cumplimiento",
    "Experiencia usuario",
  ],
  prioridad: ["Must have", "Should have", "Could have", "Nice to have"],
  estado: ["No iniciado", "En preparacion", "En ejecucion", "Pendiente evidencia", "Completado", "Bloqueado", "Descartado"],
  resultado: ["Pendiente", "Cumple", "Cumple con observaciones", "No cumple", "No aplica"],
  responsable: ["Cliente", "Oracle", "Partner", "Compartido", "Por definir"],
  riesgo: ["Bajo", "Medio", "Alto", "Bloqueante"],
  siNo: ["Si", "No", "N/A", "Por definir"],
  evidencia: ["Captura pantalla", "Reporte", "Log", "Dashboard", "Acta", "Documento tecnico", "Script", "Export CSV", "Otro"],
  unidad: ["ms", "segundos", "minutos", "horas", "%", "TPS", "IOPS", "MB/s", "GB", "USD", "conteo", "texto"],
  decision: ["Aprobado", "Aprobado con observaciones", "No aprobado", "Pendiente"],
};

function colName(index) {
  let dividend = index + 1;
  let name = "";
  while (dividend > 0) {
    const modulo = (dividend - 1) % 26;
    name = String.fromCharCode(65 + modulo) + name;
    dividend = Math.floor((dividend - modulo) / 26);
  }
  return name;
}

function setWidths(sheet, widths) {
  widths.forEach((width, i) => {
    sheet.getRange(`${colName(i)}:${colName(i)}`).format.columnWidth = width;
  });
}

function styleHeader(range, fill = theme.oracleRed) {
  range.format = {
    fill,
    font: { bold: true, color: theme.white },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
  };
}

function addOracleLogo(sheet, row = 0, col = 0, widthPx = 150, heightPx = 34) {
  if (!oracleLogoDataUrl) return;
  sheet.images.add({
    dataUrl: oracleLogoDataUrl,
    anchor: { from: { row, col }, extent: { widthPx, heightPx } },
  });
}

function styleTitle(sheet, title, subtitle) {
  sheet.showGridLines = false;
  addOracleLogo(sheet, 0, 0, 130, 30);
  sheet.getRange("C1:H1").merge();
  sheet.getRange("C1").values = [[title]];
  sheet.getRange("A1:H1").format = {
    fill: theme.oracleBlack,
    font: { bold: true, size: 16, color: theme.white },
    horizontalAlignment: "left",
    verticalAlignment: "center",
  };
  sheet.getRange("A1").format.rowHeight = 30;
  sheet.getRange("A2:H2").merge();
  sheet.getRange("A2").values = [[subtitle]];
  sheet.getRange("A2").format = {
    fill: theme.oracleGray,
    font: { italic: true, color: theme.slate },
    wrapText: true,
  };
  sheet.getRange("A2").format.rowHeight = 38;
}

function addTableSheet({ name, title, subtitle, headers, rows, tableName, widths }) {
  const sheet = workbook.worksheets.add(name);
  styleTitle(sheet, title, subtitle);
  const endCol = colName(headers.length - 1);
  sheet.getRange(`A5:${endCol}5`).values = [headers];
  styleHeader(sheet.getRange(`A5:${endCol}5`));
  sheet.getRange(`A6:${endCol}${5 + rows}`).values = Array.from({ length: rows }, () => Array(headers.length).fill(null));
  const table = sheet.tables.add(`A5:${endCol}${5 + rows}`, true, tableName);
  table.style = "TableStyleMedium4";
  sheet.freezePanes.freezeRows(5);
  sheet.getRange(`A5:${endCol}${5 + rows}`).format.verticalAlignment = "top";
  sheet.getRange(`A6:${endCol}${5 + rows}`).format.wrapText = true;
  setWidths(sheet, widths);
  return sheet;
}

function validateList(sheet, range, values) {
  sheet.dataValidations.add({ range, rule: { type: "list", values } });
}

function validateFormula(sheet, range, formula1) {
  sheet.dataValidations.add({ range, rule: { type: "list", formula1 } });
}

const inicio = workbook.worksheets.add("00_Inicio");
inicio.showGridLines = false;
addOracleLogo(inicio, 0, 0, 165, 38);
inicio.getRange("C1:H1").merge();
inicio.getRange("C1").values = [["Criterios de Exito para POC / P2P en OCI"]];
inicio.getRange("A1:H1").format = {
  fill: theme.oracleBlack,
  font: { bold: true, size: 18, color: theme.white },
  verticalAlignment: "center",
};
inicio.getRange("A1").format.rowHeight = 40;
inicio.getRange("A2:H2").merge();
inicio.getRange("A2").values = [["Plantilla para acordar alcance, criterios medibles, evidencias, responsables y aceptacion formal de pruebas con clientes."]];
inicio.getRange("A2").format = { fill: theme.oracleGray, font: { color: theme.slate }, wrapText: true };
inicio.getRange("A4:B10").values = [
  ["Indicador", "Valor"],
  ["Criterios registrados", null],
  ["Criterios Must have", null],
  ["Criterios cumplidos", null],
  ["Criterios no cumplidos", null],
  ["Casos de prueba registrados", null],
  ["Riesgos altos/bloqueantes", null],
];
styleHeader(inicio.getRange("A4:B4"));
inicio.getRange("B5:B10").formulas = [
  ["=COUNTA('01_Criterios_Exito'!$A$6:$A$155)"],
  ["=COUNTIF('01_Criterios_Exito'!$K$6:$K$155,\"Must have\")"],
  ["=COUNTIF('01_Criterios_Exito'!$M$6:$M$155,\"Cumple\")"],
  ["=COUNTIF('01_Criterios_Exito'!$M$6:$M$155,\"No cumple\")"],
  ["=COUNTA('02_Casos_Prueba'!$A$6:$A$155)"],
  ["=COUNTIF('04_Riesgos_Supuestos'!$D$6:$D$105,\"Alto\")+COUNTIF('04_Riesgos_Supuestos'!$D$6:$D$105,\"Bloqueante\")"],
];
inicio.getRange("D4:H10").merge();
inicio.getRange("D4").values = [["Como usarlo:\n1. Completa 01_Criterios_Exito durante el workshop.\n2. Desglosa solo los criterios complejos en 02_Casos_Prueba.\n3. Registra metricas y evidencias objetivas.\n4. Cierra con 05_Aceptacion para decision y firma."]];
inicio.getRange("D4").format = { fill: theme.oracleGray, font: { color: theme.oracleDarkGray }, wrapText: true };
inicio.getRange("A12:H12").merge();
inicio.getRange("A12").values = [["Convencion de diligenciamiento"]];
styleHeader(inicio.getRange("A12:H12"), theme.oracleBlack);
inicio.getRange("A13:H17").values = [
  ["Rojo Oracle", "Campos clave para acordar exito y aceptacion.", null, null, null, null, null, null],
  ["Negro", "Campos de resultado, decision o control.", null, null, null, null, null, null],
  ["Gris", "Guia y contexto para facilitar la captura.", null, null, null, null, null, null],
  ["Listas", "Usa desplegables para evitar ambiguedades en estado, resultado y prioridad.", null, null, null, null, null, null],
  ["Evidencia", "Cada criterio relevante debe tener una evidencia verificable.", null, null, null, null, null, null],
];
inicio.getRange("A13:H17").format.wrapText = true;
setWidths(inicio, [24, 28, 16, 18, 18, 18, 18, 18]);

const criterios = addTableSheet({
  name: "01_Criterios_Exito",
  title: "Criterios de exito",
  subtitle: "Hoja principal. Define que significa exito, como se mide, quien valida y que evidencia se acepta.",
  tableName: "CriteriosExito",
  rows: 150,
  headers: [
    "ID criterio",
    "Tipo prueba",
    "Categoria",
    "Criterio de exito",
    "Descripcion / alcance",
    "Metrica",
    "Unidad",
    "Valor objetivo",
    "Metodo de medicion",
    "Evidencia requerida",
    "Prioridad",
    "Responsable validacion",
    "Resultado",
    "Estado",
    "Observaciones",
  ],
  widths: [15, 16, 24, 36, 46, 24, 14, 18, 32, 26, 18, 24, 24, 22, 44],
});
criterios.getRange("A5:L5").format.fill = theme.oracleRed;
criterios.getRange("A5:L5").format.font = { bold: true, color: theme.white };
criterios.getRange("M5:O5").format.fill = theme.oracleBlack;
criterios.getRange("M5:O5").format.font = { bold: true, color: theme.white };
validateList(criterios, "B6:B155", catalogs.tipoPrueba);
validateFormula(criterios, "C6:C155", "Catalogos!$A$2:$A$15");
validateList(criterios, "G6:G155", catalogs.unidad);
validateList(criterios, "J6:J155", catalogs.evidencia);
validateList(criterios, "K6:K155", catalogs.prioridad);
validateList(criterios, "L6:L155", catalogs.responsable);
validateList(criterios, "M6:M155", catalogs.resultado);
validateList(criterios, "N6:N155", catalogs.estado);

const casos = addTableSheet({
  name: "02_Casos_Prueba",
  title: "Casos de prueba",
  subtitle: "Desglosa los criterios complejos en pasos ejecutables, datos requeridos, evidencias y resultado esperado.",
  tableName: "CasosPrueba",
  rows: 150,
  headers: [
    "ID caso",
    "ID criterio relacionado",
    "Nombre caso",
    "Precondiciones",
    "Pasos de ejecucion",
    "Datos de prueba",
    "Resultado esperado",
    "Evidencia",
    "Ejecutor",
    "Fecha planeada",
    "Resultado",
    "Estado",
    "Notas",
  ],
  widths: [14, 20, 32, 38, 46, 30, 36, 24, 20, 18, 24, 22, 42],
});
validateList(casos, "H6:H155", catalogs.evidencia);
validateList(casos, "I6:I155", catalogs.responsable);
validateList(casos, "K6:K155", catalogs.resultado);
validateList(casos, "L6:L155", catalogs.estado);
casos.getRange("J6:J155").format.numberFormat = "yyyy-mm-dd";

const metricas = addTableSheet({
  name: "03_Metricas_Evidencias",
  title: "Metricas y evidencias",
  subtitle: "Registra mediciones objetivas, fuentes, evidencia y resultado observado durante la prueba.",
  tableName: "MetricasEvidencias",
  rows: 120,
  headers: [
    "ID medicion",
    "ID criterio/caso",
    "Metrica",
    "Unidad",
    "Baseline",
    "Objetivo",
    "Resultado observado",
    "Cumple objetivo",
    "Fuente medicion",
    "Enlace / ubicacion evidencia",
    "Responsable",
    "Fecha medicion",
    "Notas",
  ],
  widths: [16, 18, 26, 14, 16, 16, 20, 18, 28, 42, 20, 18, 42],
});
validateList(metricas, "D6:D125", catalogs.unidad);
validateList(metricas, "H6:H125", catalogs.siNo);
validateList(metricas, "K6:K125", catalogs.responsable);
metricas.getRange("L6:L125").format.numberFormat = "yyyy-mm-dd";

const riesgos = addTableSheet({
  name: "04_Riesgos_Supuestos",
  title: "Riesgos, supuestos y dependencias",
  subtitle: "Controla elementos que pueden afectar el exito o la interpretacion de los resultados.",
  tableName: "RiesgosSupuestos",
  rows: 100,
  headers: [
    "ID",
    "Tipo",
    "Descripcion",
    "Nivel",
    "Impacto",
    "Mitigacion / accion",
    "Responsable",
    "Fecha compromiso",
    "Estado",
    "Notas",
  ],
  widths: [12, 18, 42, 16, 38, 42, 22, 20, 22, 42],
});
validateList(riesgos, "B6:B105", ["Riesgo", "Supuesto", "Dependencia", "Restriccion", "Decision pendiente"]);
validateList(riesgos, "D6:D105", catalogs.riesgo);
validateList(riesgos, "G6:G105", catalogs.responsable);
validateList(riesgos, "I6:I105", catalogs.estado);
riesgos.getRange("H6:H105").format.numberFormat = "yyyy-mm-dd";

const aceptacion = workbook.worksheets.add("05_Aceptacion");
styleTitle(aceptacion, "Aceptacion y cierre", "Resumen ejecutivo para registrar decision, observaciones y aprobadores de la prueba.");
aceptacion.getRange("A5:D18").values = [
  ["Campo", "Respuesta", "Guia", "Estado"],
  ["Cliente", null, "Nombre de la organizacion cliente.", "No iniciado"],
  ["Nombre de la prueba", null, "Ej. POC OCI Database Migration, P2P OKE, DR Drill.", "No iniciado"],
  ["Fecha inicio", null, "Fecha real o planeada.", "No iniciado"],
  ["Fecha cierre", null, "Fecha real o planeada.", "No iniciado"],
  ["Decision final", null, "Aprobado, aprobado con observaciones, no aprobado o pendiente.", "No iniciado"],
  ["Resumen de resultados", null, "Sintesis de criterios cumplidos y pendientes.", "No iniciado"],
  ["Observaciones cliente", null, "Comentarios o reservas del cliente.", "No iniciado"],
  ["Observaciones Oracle/partner", null, "Comentarios del equipo tecnico/comercial.", "No iniciado"],
  ["Proximos pasos", null, "Acciones posteriores a la prueba.", "No iniciado"],
  ["Aprobador cliente", null, "Nombre, cargo y correo.", "No iniciado"],
  ["Aprobador Oracle/partner", null, "Nombre, cargo y correo.", "No iniciado"],
  ["Fecha de aprobacion", null, "Fecha del sign-off.", "No iniciado"],
  ["Link acta / evidencia final", null, "Ubicacion del documento firmado o repositorio.", "No iniciado"],
];
styleHeader(aceptacion.getRange("A5:D5"));
aceptacion.tables.add("A5:D18", true, "AceptacionCierre").style = "TableStyleMedium4";
aceptacion.freezePanes.freezeRows(5);
validateList(aceptacion, "B10:B10", catalogs.decision);
validateList(aceptacion, "D6:D18", catalogs.estado);
aceptacion.getRange("B8:B9").format.numberFormat = "yyyy-mm-dd";
aceptacion.getRange("B17:B17").format.numberFormat = "yyyy-mm-dd";
aceptacion.getRange("A6:D18").format.wrapText = true;
setWidths(aceptacion, [28, 48, 58, 22]);

const plan = addTableSheet({
  name: "06_Plan_Ejecucion",
  title: "Plan de ejecucion",
  subtitle: "Agenda de sesiones, actividades, responsables, dependencias y entregables de la POC/P2P.",
  tableName: "PlanEjecucion",
  rows: 100,
  headers: [
    "ID actividad",
    "Fase",
    "Actividad",
    "Responsable",
    "Fecha inicio",
    "Fecha fin",
    "Dependencias",
    "Entregable",
    "Estado",
    "Notas",
  ],
  widths: [16, 20, 38, 22, 18, 18, 36, 32, 22, 42],
});
validateList(plan, "B6:B105", ["Preparacion", "Diseno", "Provisionamiento", "Ejecucion", "Validacion", "Cierre"]);
validateList(plan, "D6:D105", catalogs.responsable);
validateList(plan, "I6:I105", catalogs.estado);
plan.getRange("E6:F105").format.numberFormat = "yyyy-mm-dd";

const catalogSheet = workbook.worksheets.add("Catalogos");
catalogSheet.showGridLines = false;
const catalogHeaders = [["Categoria", "Tipo prueba", "Prioridad", "Estado", "Resultado", "Responsable", "Riesgo", "Si/No", "Evidencia", "Unidad", "Decision"]];
catalogSheet.getRange("A1:K1").values = catalogHeaders;
styleHeader(catalogSheet.getRange("A1:K1"), theme.oracleBlack);
const maxRows = Math.max(...Object.values(catalogs).map((items) => items.length));
const rows = Array.from({ length: maxRows }, (_, i) => [
  catalogs.categoria[i] ?? null,
  catalogs.tipoPrueba[i] ?? null,
  catalogs.prioridad[i] ?? null,
  catalogs.estado[i] ?? null,
  catalogs.resultado[i] ?? null,
  catalogs.responsable[i] ?? null,
  catalogs.riesgo[i] ?? null,
  catalogs.siNo[i] ?? null,
  catalogs.evidencia[i] ?? null,
  catalogs.unidad[i] ?? null,
  catalogs.decision[i] ?? null,
]);
catalogSheet.getRange(`A2:K${maxRows + 1}`).values = rows;
catalogSheet.tables.add(`A1:K${maxRows + 1}`, true, "CatalogosCriterios").style = "TableStyleMedium4";
catalogSheet.freezePanes.freezeRows(1);
setWidths(catalogSheet, [26, 20, 18, 22, 26, 18, 18, 16, 22, 16, 28]);

for (const sheet of workbook.worksheets.items) {
  const used = sheet.getUsedRange();
  if (used) used.format.verticalAlignment = "top";
}

await fs.mkdir(outputDir, { recursive: true });

const inspectSummary = await workbook.inspect({
  kind: "sheet,table",
  maxChars: 5000,
  tableMaxRows: 3,
  tableMaxCols: 6,
});
console.log(inspectSummary.ndjson);

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "formula error scan",
});
console.log(errors.ndjson);

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputFile);
console.log(`Saved ${outputFile}`);
