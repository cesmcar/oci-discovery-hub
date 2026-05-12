import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "web");
const outputDir = path.join(__dirname, "outputs");
const port = Number(process.env.PORT || 4173);
const logoPath = path.join(outputDir, "oci-discovery", "oracle-logo", "Oracle logo.png");

const mimeTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  [".zip", "application/zip"],
]);

function safeResolve(base, requestPath) {
  const decoded = decodeURIComponent(requestPath.split("?")[0]);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const resolved = path.join(base, normalized);
  if (!resolved.startsWith(base)) return null;
  return resolved;
}

async function serveFile(res, filePath) {
  const data = await fs.readFile(filePath);
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": mimeTypes.get(ext) || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  res.end(data);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").replace(/^\uFEFF/, "");
  return raw ? JSON.parse(raw) : {};
}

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

function styleHeader(range, fill = "#C74634") {
  range.format = {
    fill,
    font: { bold: true, color: "#FFFFFF" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
  };
}

function safeRows(rows) {
  return Array.isArray(rows) ? rows : [];
}

function nonEmptyRows(rows, keys) {
  return safeRows(rows).filter((row) => keys.some((key) => String(row?.[key] ?? "").trim()));
}

async function addLogo(sheet) {
  try {
    const logo = await fs.readFile(logoPath);
    sheet.images.add({
      dataUrl: `data:image/png;base64,${logo.toString("base64")}`,
      anchor: { from: { row: 0, col: 0 }, extent: { widthPx: 145, heightPx: 34 } },
    });
  } catch {
    // Logo is optional for local exports.
  }
}

async function styleTitle(sheet, title, subtitle) {
  sheet.showGridLines = false;
  await addLogo(sheet);
  sheet.getRange("C1:H1").merge();
  sheet.getRange("C1").values = [[title]];
  sheet.getRange("A1:H1").format = {
    fill: "#161513",
    font: { bold: true, size: 16, color: "#FFFFFF" },
    horizontalAlignment: "left",
    verticalAlignment: "center",
  };
  sheet.getRange("A1").format.rowHeight = 32;
  sheet.getRange("A2:H2").merge();
  sheet.getRange("A2").values = [[subtitle]];
  sheet.getRange("A2").format = {
    fill: "#F5F4F2",
    font: { color: "#475569", italic: true },
    wrapText: true,
  };
  sheet.getRange("A2").format.rowHeight = 36;
}

function addTable(sheet, headers, rows, tableName, widths) {
  const endCol = colName(headers.length - 1);
  const body = rows.length ? rows : [Array(headers.length).fill(null)];
  sheet.getRange(`A5:${endCol}5`).values = [headers];
  sheet.getRange(`A6:${endCol}${5 + body.length}`).values = body;
  styleHeader(sheet.getRange(`A5:${endCol}5`));
  sheet.tables.add(`A5:${endCol}${5 + body.length}`, true, tableName).style = "TableStyleMedium4";
  sheet.freezePanes.freezeRows(5);
  sheet.getRange(`A5:${endCol}${5 + body.length}`).format.wrapText = true;
  sheet.getRange(`A5:${endCol}${5 + body.length}`).format.verticalAlignment = "top";
  setWidths(sheet, widths);
}

async function buildExcel(data) {
  const workbook = Workbook.create();
  const corporate = data.corporate || {};
  const applications = nonEmptyRows(data.applications, ["nombre", "unidad", "dueno", "dependencias"]);
  const services = nonEmptyRows(data.services, ["actual", "destino", "notas"]);
  const criteria = nonEmptyRows(data.criteria, ["criterio", "metrica", "objetivo"]);
  const tests = nonEmptyRows(data.tests, ["caso", "criterio", "pasos", "esperado"]);

  const inicio = workbook.worksheets.add("00_Resumen");
  await styleTitle(inicio, "Export OCI Discovery Hub", "Archivo generado localmente desde la interfaz web.");
  inicio.getRange("A5:B14").values = [
    ["Campo", "Valor"],
    ["Cliente", corporate.cliente || ""],
    ["Industria", corporate.industria || ""],
    ["Pais / region", corporate.pais || ""],
    ["Contacto ejecutivo", corporate.contactoEjecutivo || ""],
    ["Contacto tecnico", corporate.contactoTecnico || ""],
    ["Region OCI preferida", corporate.regionOci || ""],
    ["Aplicaciones capturadas", applications.length],
    ["Servicios capturados", services.length],
    ["Criterios capturados", criteria.length],
  ];
  styleHeader(inicio.getRange("A5:B5"));
  inicio.tables.add("A5:B14", true, "ResumenExport").style = "TableStyleMedium4";
  inicio.getRange("D5:H8").merge();
  inicio.getRange("D5").values = [[corporate.objetivo || "Objetivo de negocio pendiente de diligenciar."]];
  inicio.getRange("D5").format = { fill: "#F5F4F2", wrapText: true };
  inicio.getRange("D10:H13").merge();
  inicio.getRange("D10").values = [[corporate.restricciones || "Restricciones / cumplimiento pendientes de diligenciar."]];
  inicio.getRange("D10").format = { fill: "#F5F4F2", wrapText: true };
  setWidths(inicio, [28, 34, 4, 24, 24, 24, 24, 24]);

  const apps = workbook.worksheets.add("01_Aplicaciones");
  await styleTitle(apps, "Aplicaciones y workloads", "Informacion funcional capturada en la web.");
  addTable(
    apps,
    ["Aplicacion / workload", "Unidad negocio", "Ambiente", "Criticidad", "Dueno tecnico", "RTO", "RPO", "Dependencias"],
    applications.map((row) => [row.nombre, row.unidad, row.ambiente, row.criticidad, row.dueno, row.rto, row.rpo, row.dependencias]),
    "Aplicaciones",
    [30, 24, 18, 16, 24, 12, 12, 44],
  );

  const svc = workbook.worksheets.add("02_Servicios_Sizing");
  await styleTitle(svc, "Servicios y sizing OCI", "Inventario tecnico inicial y mapeo a servicios OCI destino.");
  addTable(
    svc,
    ["Servicio actual", "Categoria OCI", "Servicio OCI destino", "vCPU/OCPU", "Memoria GB", "Storage GB", "HA", "DR", "Notas"],
    services.map((row) => [row.actual, row.categoria, row.destino, Number(row.cpu) || null, Number(row.memoria) || null, Number(row.storage) || null, row.ha, row.dr, row.notas]),
    "ServiciosSizing",
    [30, 28, 34, 14, 14, 14, 14, 14, 44],
  );
  svc.getRange("D6:F200").format.numberFormat = "0";

  const crit = workbook.worksheets.add("03_Criterios_Exito");
  await styleTitle(crit, "Criterios de exito POC/P2P", "Criterios medibles, evidencia, prioridad y resultado.");
  addTable(
    crit,
    ["Criterio", "Categoria", "Metrica", "Objetivo", "Evidencia", "Prioridad", "Responsable", "Resultado"],
    criteria.map((row) => [row.criterio, row.categoria, row.metrica, row.objetivo, row.evidencia, row.prioridad, row.responsable, row.resultado]),
    "CriteriosExito",
    [42, 24, 24, 22, 24, 18, 20, 24],
  );

  const cases = workbook.worksheets.add("04_Casos_Evidencias");
  await styleTitle(cases, "Casos y evidencias", "Casos de prueba asociados a los criterios de exito.");
  addTable(
    cases,
    ["Caso", "Criterio relacionado", "Pasos", "Resultado esperado", "Evidencia", "Estado", "Notas"],
    tests.map((row) => [row.caso, row.criterio, row.pasos, row.esperado, row.evidencia, row.estado, row.notas]),
    "CasosEvidencias",
    [28, 30, 46, 38, 24, 22, 44],
  );

  const output = await SpreadsheetFile.exportXlsx(workbook);
  await fs.mkdir(path.join(outputDir, "generated"), { recursive: true });
  const tempFile = path.join(outputDir, "generated", `oci-discovery-hub-${Date.now()}.xlsx`);
  await output.save(tempFile);
  const buffer = await fs.readFile(tempFile);
  await fs.rm(tempFile, { force: true });
  return buffer;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://localhost:${port}`);
    if (req.method === "POST" && url.pathname === "/api/export/excel") {
      const data = await readJsonBody(req);
      const excel = await buildExcel(data);
      const stamp = new Date().toISOString().slice(0, 10);
      res.writeHead(200, {
        "Content-Type": mimeTypes.get(".xlsx"),
        "Content-Disposition": `attachment; filename="OCI_Discovery_Hub_${stamp}.xlsx"`,
        "Cache-Control": "no-store",
      });
      res.end(excel);
      return;
    }

    if (url.pathname.startsWith("/outputs/")) {
      const filePath = safeResolve(outputDir, url.pathname.replace("/outputs/", ""));
      if (!filePath) throw new Error("Invalid output path");
      await serveFile(res, filePath);
      return;
    }

    const requested = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = safeResolve(publicDir, requested);
    if (!filePath) throw new Error("Invalid public path");
    await serveFile(res, filePath);
  } catch (error) {
    console.error(error);
    const status = req.url?.startsWith("/api/") ? 500 : 404;
    res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(status === 500 ? "Error interno generando la respuesta" : "No encontrado");
  }
});

server.listen(port, () => {
  console.log(`OCI Discovery Web disponible en http://localhost:${port}`);
});
