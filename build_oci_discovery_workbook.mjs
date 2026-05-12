import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = "outputs/oci-discovery";
const outputFile = `${outputDir}/Plantilla_Discovery_Migracion_OCI_Oracle.xlsx`;
const logoFile = `${outputDir}/oracle-logo/Oracle logo.png`;

const workbook = Workbook.create();

const theme = {
  oracleRed: "#C74634",
  oracleBlack: "#161513",
  oracleGray: "#F5F4F2",
  oracleWarmGray: "#E5E1DD",
  oracleDarkGray: "#312D2A",
  navy: "#312D2A",
  teal: "#0F766E",
  blue: "#2563EB",
  green: "#16A34A",
  amber: "#D97706",
  red: "#DC2626",
  slate: "#334155",
  lightBlue: "#DBEAFE",
  lightTeal: "#CCFBF1",
  lightAmber: "#FEF3C7",
  lightRed: "#FEE2E2",
  gray: "#F8FAFC",
  border: "#CBD5E1",
  white: "#FFFFFF",
};

let oracleLogoDataUrl = null;
try {
  const logoBytes = await fs.readFile(logoFile);
  oracleLogoDataUrl = `data:image/png;base64,${logoBytes.toString("base64")}`;
} catch {
  oracleLogoDataUrl = null;
}

const serviceCategories = [
  "Compute",
  "Containers & Serverless",
  "Database",
  "Storage",
  "Networking",
  "Security, Identity & Compliance",
  "Observability & Management",
  "Analytics & Data",
  "Integration",
  "Developer Services",
  "AI & Machine Learning",
  "Migration & Hybrid",
  "Governance & Administration",
  "Marketplace / ISV",
  "Other / Por definir",
];

const ociServices = [
  "Compute",
  "Bare Metal Compute",
  "Dedicated VM Host",
  "Autoscaling",
  "Instance Pools",
  "Container Instances",
  "Oracle Kubernetes Engine (OKE)",
  "Functions",
  "API Gateway",
  "Autonomous AI Database",
  "Base Database Service",
  "Exadata Database Service",
  "Exadata Cloud@Customer",
  "MySQL HeatWave",
  "NoSQL Database Cloud Service",
  "PostgreSQL",
  "GoldenGate",
  "Object Storage",
  "Archive Storage",
  "Block Volume",
  "File Storage",
  "Storage Gateway",
  "Data Transfer",
  "Virtual Cloud Network (VCN)",
  "Load Balancer",
  "Network Load Balancer",
  "FastConnect",
  "VPN Connect",
  "Dynamic Routing Gateway (DRG)",
  "NAT Gateway",
  "Internet Gateway",
  "Service Gateway",
  "DNS",
  "Traffic Management",
  "Web Application Firewall (WAF)",
  "Network Firewall",
  "Bastion",
  "Identity and Access Management (IAM)",
  "Identity Domains",
  "Vault",
  "Certificates",
  "Cloud Guard",
  "Security Zones",
  "Audit",
  "Vulnerability Scanning",
  "Logging",
  "Monitoring",
  "Notifications",
  "Events",
  "Logging Analytics",
  "Operations Insights",
  "Database Management",
  "Resource Manager",
  "Stack Monitoring",
  "Application Performance Monitoring",
  "Data Integration",
  "Data Flow",
  "Data Catalog",
  "Data Science",
  "AI Services",
  "Document Understanding",
  "Vision",
  "Language",
  "Speech",
  "Generative AI",
  "Streaming",
  "Service Connector Hub",
  "Queue",
  "Email Delivery",
  "DevOps",
  "Container Registry",
  "Artifacts Registry",
  "Visual Builder",
  "Oracle Integration",
  "Migration Hub",
  "Cloud Migrations",
  "Database Migration",
  "Full Stack Disaster Recovery",
  "Marketplace",
  "Cloud Advisor",
  "Budgets",
  "Cost Analysis",
  "Tagging",
  "Compartments",
  "Quotas",
];

const catalogs = {
  criticidad: ["Critica", "Alta", "Media", "Baja"],
  ambientes: ["Produccion", "Preproduccion", "QA", "Desarrollo", "DR", "Sandbox"],
  siNo: ["Si", "No", "N/A", "Por definir"],
  estado: ["No iniciado", "En levantamiento", "Validado", "Pendiente cliente", "Completado"],
  tipoMigracion: ["Rehost", "Replatform", "Refactor", "Repurchase", "Retire", "Retain", "Por definir"],
  sistemaOperativo: ["Oracle Linux", "Red Hat Enterprise Linux", "Ubuntu", "SUSE Linux", "Windows Server", "AIX", "Solaris", "Otro"],
  motorBD: ["Oracle Database", "MySQL", "PostgreSQL", "SQL Server", "MongoDB", "DB2", "MariaDB", "NoSQL", "Otro"],
  protocolo: ["HTTP/HTTPS", "TCP", "UDP", "ICMP", "SSH", "RDP", "NFS", "SMB", "iSCSI", "Otro"],
  conectividad: ["FastConnect", "VPN IPSec", "Internet", "Interconnect tercero", "OCI-OCI peering", "Por definir"],
  riesgos: ["Sin riesgo", "En observacion", "En riesgo", "Bloqueado"],
  frecuencia: ["Tiempo real", "Minutal", "Horaria", "Diaria", "Semanal", "Mensual", "Bajo demanda"],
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

function styleHeader(range, fill = theme.navy) {
  range.format = {
    fill,
    font: { bold: true, color: theme.white },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
  };
}

function addOracleLogo(sheet, row = 0, col = 0, widthPx = 150, heightPx = 34) {
  if (oracleLogoDataUrl) {
    sheet.images.add({
      dataUrl: oracleLogoDataUrl,
      anchor: { from: { row, col }, extent: { widthPx, heightPx } },
    });
  }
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

function addTableSheet({ name, title, subtitle, headers, rows = 100, tableName, widths = [] }) {
  const sheet = workbook.worksheets.add(name);
  styleTitle(sheet, title, subtitle);
  const endCol = colName(headers.length - 1);
  sheet.getRange(`A5:${endCol}5`).values = [headers];
  styleHeader(sheet.getRange(`A5:${endCol}5`));
  const blankRows = Array.from({ length: rows }, () => Array(headers.length).fill(null));
  sheet.getRange(`A6:${endCol}${5 + rows}`).values = blankRows;
  const table = sheet.tables.add(`A5:${endCol}${5 + rows}`, true, tableName);
  table.style = "TableStyleMedium4";
  styleHeader(sheet.getRange(`A5:${endCol}5`), theme.oracleRed);
  sheet.freezePanes.freezeRows(5);
  sheet.getRange(`A6:${endCol}${5 + rows}`).format.wrapText = true;
  sheet.getRange(`A5:${endCol}${5 + rows}`).format.verticalAlignment = "top";
  if (widths.length) setWidths(sheet, widths);
  return sheet;
}

function validateList(sheet, range, values) {
  sheet.dataValidations.add({ range, rule: { type: "list", values } });
}

function validateFormula(sheet, range, formula1) {
  sheet.dataValidations.add({ range, rule: { type: "list", formula1 } });
}

const dashboard = workbook.worksheets.add("00_Inicio");
dashboard.showGridLines = false;
addOracleLogo(dashboard, 0, 0, 160, 38);
dashboard.getRange("C1:H1").merge();
dashboard.getRange("C1").values = [["Discovery y Migracion a Oracle Cloud Infrastructure (OCI)"]];
dashboard.getRange("A1:H1").format = {
  fill: theme.oracleBlack,
  font: { bold: true, size: 18, color: theme.white },
  horizontalAlignment: "left",
};
dashboard.getRange("A1").format.rowHeight = 40;
dashboard.getRange("A2:H2").merge();
dashboard.getRange("A2").values = [["Version simplificada para captura inicial con hojas detalladas opcionales. Empieza por 01_Captura_Rapida y completa las demas hojas solo cuando el servicio lo requiera."]];
dashboard.getRange("A2").format = { fill: theme.oracleGray, font: { color: theme.slate }, wrapText: true };
dashboard.getRange("A4:B9").values = [
  ["Indicador", "Valor"],
  ["Items en captura rapida", null],
  ["Aplicaciones registradas", null],
  ["Servicios/workloads registrados", null],
  ["Servicios con criticidad alta", null],
  ["Items de migracion en riesgo", null],
];
styleHeader(dashboard.getRange("A4:B4"), theme.oracleRed);
dashboard.getRange("B5:B9").formulas = [
  ["=COUNTA('01_Captura_Rapida'!$A$6:$A$155)"],
  ["=COUNTA('03_Aplicaciones'!$A$6:$A$105)"],
  ["=COUNTA('04_Inventario_Servicios'!$A$6:$A$205)"],
  ["=COUNTIF('04_Inventario_Servicios'!$J$6:$J$205,\"Alta\")"],
  ["=COUNTIF('11_Migracion'!$M$6:$M$105,\"En riesgo\")"],
];
dashboard.getRange("A12:H12").merge();
dashboard.getRange("A12").values = [["Flujo simple de diligenciamiento"]];
styleHeader(dashboard.getRange("A12:H12"), theme.oracleBlack);
dashboard.getRange("A13:H18").values = [
  ["1", "01_Captura_Rapida", "Llenar primero. Reune lo minimo por aplicacion/workload: dueno, ambiente, criticidad, capacidad y OCI destino.", null, null, null, null, null],
  ["2", "02_Info_Corporativa y 03_Aplicaciones", "Completar si se requiere detalle funcional: usuarios, RTO/RPO, cumplimiento y dependencias.", null, null, null, null, null],
  ["3", "04_Inventario_Servicios", "Usar si hay inventario tecnico consolidado por VM, BD, storage, red u otros servicios.", null, null, null, null, null],
  ["4", "05 a 10", "Detalle opcional por dominio cuando el sizing o la arquitectura necesiten mas precision.", null, null, null, null, null],
  ["5", "11_Migracion", "Plan de olas, estrategia, riesgos, fechas y responsables.", null, null, null, null, null],
  ["6", "Catalogos", "Ajustar listas desplegables al lenguaje del cliente sin romper las hojas.", null, null, null, null, null],
];
dashboard.getRange("B13:H18").format.wrapText = true;
dashboard.getRange("D4:H10").merge();
dashboard.getRange("D4").values = [["Convencion visual:\nRojo Oracle = campo obligatorio o encabezado principal.\nGris = guia o campo opcional.\nListas desplegables = respuesta estandarizada para acelerar workshops."]];
dashboard.getRange("D4").format = { fill: theme.oracleGray, font: { color: theme.oracleDarkGray }, wrapText: true };
setWidths(dashboard, [11, 30, 70, 18, 18, 18, 18, 18]);

const quick = addTableSheet({
  name: "01_Captura_Rapida",
  title: "Captura rapida para discovery OCI",
  subtitle: "Completa esta hoja primero. Las columnas rojas son obligatorias para una primera estimacion; las demas refinan diseno, seguridad y migracion.",
  tableName: "CapturaRapida",
  rows: 150,
  headers: [
    "ID",
    "Aplicacion / workload",
    "Servicio actual",
    "Categoria OCI",
    "Ambiente",
    "Criticidad",
    "Dueno tecnico",
    "vCPU/OCPU",
    "Memoria GB",
    "Storage GB",
    "Base de datos / motor",
    "Dependencias clave",
    "Servicio OCI destino",
    "Estrategia migracion",
    "Riesgo",
    "Notas",
  ],
  widths: [12, 30, 30, 26, 18, 16, 24, 14, 14, 14, 24, 34, 34, 22, 18, 42],
});
validateFormula(quick, "D6:D155", "Catalogos!$A$2:$A$16");
validateList(quick, "E6:E155", catalogs.ambientes);
validateList(quick, "F6:F155", catalogs.criticidad);
validateFormula(quick, "M6:M155", "Catalogos!$B$2:$B$78");
validateList(quick, "N6:N155", catalogs.tipoMigracion);
validateList(quick, "O6:O155", catalogs.riesgos);
quick.getRange("A5:G5").format.fill = theme.oracleRed;
quick.getRange("A5:G5").format.font = { bold: true, color: theme.white };
quick.getRange("H5:P5").format.fill = theme.oracleBlack;
quick.getRange("H5:P5").format.font = { bold: true, color: theme.white };
quick.getRange("A3:P3").merge();
quick.getRange("A3").values = [["Campos minimos sugeridos: ID, Aplicacion/workload, Servicio actual, Categoria OCI, Ambiente, Criticidad y Dueno tecnico."]];
quick.getRange("A3").format = { fill: theme.lightAmber, font: { bold: true, color: theme.oracleDarkGray }, wrapText: true };

const corp = workbook.worksheets.add("02_Info_Corporativa");
styleTitle(corp, "Informacion corporativa", "Captura los datos generales del cliente y del proceso de discovery.");
corp.getRange("A5:D25").values = [
  ["Campo", "Respuesta del cliente", "Notas / guia", "Estado"],
  ["Nombre legal de la compania", null, "Razon social completa.", "No iniciado"],
  ["Nombre comercial", null, "Marca o nombre usado en el proyecto.", "No iniciado"],
  ["Industria / vertical", null, "Ej. banca, retail, salud, gobierno, manufactura.", "No iniciado"],
  ["Pais(es) de operacion", null, "Incluye jurisdicciones relevantes para datos.", "No iniciado"],
  ["Contacto ejecutivo", null, "Nombre, cargo, correo, telefono.", "No iniciado"],
  ["Contacto tecnico", null, "Nombre, cargo, correo, telefono.", "No iniciado"],
  ["Contacto seguridad/compliance", null, "Responsable de riesgos, privacidad o auditoria.", "No iniciado"],
  ["Objetivo de migracion", null, "Drivers: renovacion DC, costos, resiliencia, modernizacion, DR.", "No iniciado"],
  ["Fecha objetivo", null, "Fecha esperada de salida a produccion o cierre de migracion.", "No iniciado"],
  ["Regulaciones aplicables", null, "Ej. PCI, ISO, SOC, HIPAA, GDPR, regulador local.", "No iniciado"],
  ["Residencia de datos", null, "Restricciones por pais/region.", "No iniciado"],
  ["Modelo de soporte esperado", null, "Cliente, Oracle, partner, operacion compartida.", "No iniciado"],
  ["Regiones OCI preferidas", null, "Ej. sa-saopaulo-1, us-ashburn-1, eu-frankfurt-1.", "No iniciado"],
  ["Modelo de conectividad esperado", null, "FastConnect, VPN, Internet, hibrido.", "No iniciado"],
  ["Presupuesto / centro de costo", null, "Opcional para etiquetado y gobierno financiero.", "No iniciado"],
  ["Restricciones clave", null, "Tecnicas, contractuales, operativas, auditoria.", "No iniciado"],
  ["Supuestos acordados", null, "Supuestos usados para sizing y diseno inicial.", "No iniciado"],
  ["Fuentes de informacion", null, "CMDB, exports, entrevistas, diagramas, monitoreo.", "No iniciado"],
  ["Observaciones", null, "Notas adicionales.", "No iniciado"],
  ["Version de la captura", null, "Control interno del documento.", "No iniciado"],
];
styleHeader(corp.getRange("A5:D5"), theme.teal);
corp.tables.add("A5:D25", true, "InfoCorporativa");
corp.freezePanes.freezeRows(5);
validateList(corp, "D6:D25", catalogs.estado);
setWidths(corp, [34, 44, 72, 22]);
corp.getRange("A6:D25").format.wrapText = true;

const apps = addTableSheet({
  name: "03_Aplicaciones",
  title: "Aplicaciones",
  subtitle: "Inventario funcional de aplicaciones, duenos, criticidad, dependencias y objetivos de recuperacion.",
  tableName: "Aplicaciones",
  rows: 100,
  headers: [
    "ID aplicacion",
    "Nombre aplicacion",
    "Unidad negocio",
    "Dueno negocio",
    "Dueno tecnico",
    "Ambiente",
    "Criticidad",
    "Usuarios concurrentes",
    "Horario operacion",
    "RTO horas",
    "RPO horas",
    "Cumplimiento / datos sensibles",
    "Dependencias upstream",
    "Dependencias downstream",
    "Observaciones",
  ],
  widths: [18, 28, 24, 24, 24, 18, 16, 18, 22, 14, 14, 32, 34, 34, 42],
});
validateList(apps, "F6:F105", catalogs.ambientes);
validateList(apps, "G6:G105", catalogs.criticidad);
validateList(apps, "L6:L105", catalogs.siNo);

const inventory = addTableSheet({
  name: "04_Inventario_Servicios",
  title: "Inventario consolidado de servicios y workloads",
  subtitle: "Hoja principal para registrar cualquier servicio actual y mapearlo contra un servicio objetivo de OCI.",
  tableName: "InventarioServicios",
  rows: 200,
  headers: [
    "ID workload",
    "Aplicacion relacionada",
    "Servicio actual / componente",
    "Categoria OCI",
    "vCPU / OCPU",
    "Memoria GB",
    "Almacenamiento GB",
    "IOPS / throughput",
    "Ambiente",
    "Criticidad",
    "Servicio OCI destino",
    "Region OCI propuesta",
    "HA requerido",
    "DR requerido",
    "Licenciamiento actual",
    "Observaciones sizing",
  ],
  widths: [18, 28, 30, 26, 14, 14, 18, 22, 18, 16, 34, 24, 16, 16, 26, 40],
});
validateFormula(inventory, "D6:D205", "Catalogos!$A$2:$A$16");
validateList(inventory, "I6:I205", catalogs.ambientes);
validateList(inventory, "J6:J205", catalogs.criticidad);
validateFormula(inventory, "K6:K205", "Catalogos!$B$2:$B$78");
validateList(inventory, "M6:N205", catalogs.siNo);
inventory.getRange("E6:G205").format.numberFormat = "0";

const compute = addTableSheet({
  name: "05_Compute_VM_BM",
  title: "Compute, maquinas virtuales y bare metal",
  subtitle: "Detalle de servidores actuales para estimar shapes, imagenes, licencias y requerimientos de disponibilidad.",
  tableName: "ComputeVM",
  rows: 150,
  headers: [
    "ID servidor",
    "Aplicacion",
    "Hostname",
    "IP actual",
    "Sistema operativo",
    "Version OS",
    "vCPU",
    "Memoria GB",
    "Disco SO GB",
    "Discos datos GB",
    "IOPS pico",
    "Shape OCI sugerido",
    "Imagen / marketplace",
    "Agente backup",
    "Ventana mantenimiento",
    "Notas",
  ],
  widths: [16, 28, 24, 18, 24, 18, 12, 14, 16, 18, 16, 24, 26, 16, 24, 38],
});
validateList(compute, "E6:E155", catalogs.sistemaOperativo);
validateList(compute, "N6:N155", catalogs.siNo);
compute.getRange("G6:K155").format.numberFormat = "0";

const db = addTableSheet({
  name: "06_Bases_Datos",
  title: "Bases de datos",
  subtitle: "Motores, versiones, tamano, rendimiento, licenciamiento, HA/DR y opcion de servicio OCI destino.",
  tableName: "BasesDatos",
  rows: 120,
  headers: [
    "ID BD",
    "Aplicacion",
    "Motor",
    "Version",
    "Edicion",
    "Tamano GB",
    "Crecimiento mensual GB",
    "TPS / conexiones pico",
    "HA actual",
    "DR actual",
    "Backup retencion dias",
    "Licencia / BYOL",
    "Servicio OCI destino",
    "Ventana migracion",
    "Metodo migracion",
    "Notas",
  ],
  widths: [16, 28, 24, 16, 18, 16, 22, 22, 18, 18, 20, 20, 34, 22, 24, 38],
});
validateList(db, "C6:C125", catalogs.motorBD);
validateList(db, "I6:J125", catalogs.siNo);
validateFormula(db, "M6:M125", "Catalogos!$B$2:$B$78");
validateList(db, "O6:O125", ["Data Pump", "RMAN", "GoldenGate", "Database Migration", "Export/import nativo", "Replicacion terceros", "Por definir"]);
db.getRange("F6:H125").format.numberFormat = "0";

const network = addTableSheet({
  name: "07_Red_Conectividad",
  title: "Red y conectividad",
  subtitle: "Segmentacion, trafico, puertos, conectividad hibrida y requerimientos de balanceo o seguridad perimetral.",
  tableName: "RedConectividad",
  rows: 120,
  headers: [
    "ID flujo/red",
    "Aplicacion / servicio",
    "Origen",
    "Destino",
    "Puerto",
    "Protocolo",
    "Ancho banda requerido Mbps",
    "Latencia maxima ms",
    "Conectividad requerida",
    "Exposicion publica",
    "Balanceador requerido",
    "DNS requerido",
    "Firewall/WAF requerido",
    "Notas",
  ],
  widths: [18, 28, 28, 28, 12, 18, 24, 20, 28, 18, 20, 16, 22, 40],
});
validateList(network, "F6:F125", catalogs.protocolo);
validateList(network, "I6:I125", catalogs.conectividad);
validateList(network, "J6:M125", catalogs.siNo);
network.getRange("E6:H125").format.numberFormat = "0";

const storage = addTableSheet({
  name: "08_Almacenamiento",
  title: "Almacenamiento",
  subtitle: "Volumenes, shares, objetos, retencion, performance y datos a migrar.",
  tableName: "Almacenamiento",
  rows: 120,
  headers: [
    "ID storage",
    "Aplicacion / servicio",
    "Tipo actual",
    "Capacidad usada GB",
    "Capacidad provisionada GB",
    "Crecimiento mensual GB",
    "IOPS",
    "Throughput MB/s",
    "Retencion / backup",
    "Cifrado requerido",
    "Servicio OCI destino",
    "Metodo carga/migracion",
    "Notas",
  ],
  widths: [18, 28, 22, 20, 24, 22, 14, 18, 24, 18, 32, 28, 40],
});
validateList(storage, "C6:C125", ["Block", "File/NAS", "Object", "Archive", "Backup", "Snapshot", "Otro"]);
validateList(storage, "J6:J125", catalogs.siNo);
validateFormula(storage, "K6:K125", "Catalogos!$B$2:$B$78");
storage.getRange("D6:H125").format.numberFormat = "0";

const security = addTableSheet({
  name: "09_Seguridad_IAM",
  title: "Seguridad, IAM y cumplimiento",
  subtitle: "Identidades, accesos, secretos, cifrado, auditoria, postura de seguridad y controles requeridos.",
  tableName: "SeguridadIAM",
  rows: 100,
  headers: [
    "ID control",
    "Dominio",
    "Requerimiento",
    "Sistema actual",
    "Servicio OCI destino",
    "Datos sensibles",
    "Cifrado en reposo",
    "Cifrado en transito",
    "Integracion IdP",
    "Auditoria requerida",
    "Responsable",
    "Estado",
    "Notas",
  ],
  widths: [16, 24, 38, 28, 32, 18, 18, 18, 18, 18, 24, 20, 40],
});
validateList(security, "B6:B105", ["IAM", "Red", "Datos", "Aplicacion", "Logs", "Secretos", "Vulnerabilidades", "Cumplimiento", "Otro"]);
validateFormula(security, "E6:E105", "Catalogos!$B$2:$B$78");
validateList(security, "F6:J105", catalogs.siNo);
validateList(security, "L6:L105", catalogs.estado);

const ops = addTableSheet({
  name: "10_Operaciones",
  title: "Operaciones y observabilidad",
  subtitle: "Monitoreo, logs, backups, parches, automatizacion, soporte y operacion recurrente en OCI.",
  tableName: "Operaciones",
  rows: 100,
  headers: [
    "ID operativo",
    "Aplicacion / servicio",
    "Monitoreo actual",
    "Metricas clave",
    "Logs requeridos",
    "Alertas requeridas",
    "Backup requerido",
    "Frecuencia backup",
    "Retencion backup dias",
    "Patching",
    "Runbook existente",
    "Servicio OCI destino",
    "Responsable operacion",
    "Notas",
  ],
  widths: [16, 28, 26, 30, 26, 24, 18, 20, 22, 18, 18, 32, 26, 40],
});
validateList(ops, "F6:G105", catalogs.siNo);
validateList(ops, "H6:H105", catalogs.frecuencia);
validateList(ops, "J6:K105", catalogs.siNo);
validateFormula(ops, "L6:L105", "Catalogos!$B$2:$B$78");
ops.getRange("I6:I105").format.numberFormat = "0";

const migration = addTableSheet({
  name: "11_Migracion",
  title: "Plan de migracion",
  subtitle: "Olas, estrategia, dependencias, esfuerzo, ventanas, riesgos y responsables.",
  tableName: "PlanMigracion",
  rows: 100,
  headers: [
    "ID item",
    "Aplicacion / workload",
    "Ola",
    "Estrategia",
    "Pre-requisitos",
    "Dependencias",
    "Complejidad",
    "Esfuerzo estimado dias",
    "Fecha inicio objetivo",
    "Fecha fin objetivo",
    "Ventana corte",
    "Plan rollback",
    "Riesgo",
    "Responsable cliente",
    "Responsable Oracle/partner",
    "Estado",
    "Notas",
  ],
  widths: [14, 30, 12, 18, 34, 34, 16, 22, 20, 20, 20, 28, 18, 24, 28, 20, 40],
});
validateList(migration, "D6:D105", catalogs.tipoMigracion);
validateList(migration, "G6:G105", ["Baja", "Media", "Alta", "Muy alta"]);
validateList(migration, "M6:M105", catalogs.riesgos);
validateList(migration, "P6:P105", catalogs.estado);
migration.getRange("H6:H105").format.numberFormat = "0";
migration.getRange("I6:J105").format.numberFormat = "yyyy-mm-dd";

const catalogSheet = workbook.worksheets.add("Catalogos");
catalogSheet.showGridLines = false;
const catalogHeaders = [
  ["Categorias OCI", "Servicios OCI destino", "Criticidad", "Ambientes", "Si/No", "Estado captura", "Estrategia migracion", "Riesgo", "Frecuencia"],
];
catalogSheet.getRange("A1:I1").values = catalogHeaders;
styleHeader(catalogSheet.getRange("A1:I1"), theme.slate);
const maxRows = Math.max(
  serviceCategories.length,
  ociServices.length,
  catalogs.criticidad.length,
  catalogs.ambientes.length,
  catalogs.siNo.length,
  catalogs.estado.length,
  catalogs.tipoMigracion.length,
  catalogs.riesgos.length,
  catalogs.frecuencia.length,
);
const catalogRows = Array.from({ length: maxRows }, (_, i) => [
  serviceCategories[i] ?? null,
  ociServices[i] ?? null,
  catalogs.criticidad[i] ?? null,
  catalogs.ambientes[i] ?? null,
  catalogs.siNo[i] ?? null,
  catalogs.estado[i] ?? null,
  catalogs.tipoMigracion[i] ?? null,
  catalogs.riesgos[i] ?? null,
  catalogs.frecuencia[i] ?? null,
]);
catalogSheet.getRange(`A2:I${maxRows + 1}`).values = catalogRows;
catalogSheet.tables.add(`A1:I${maxRows + 1}`, true, "CatalogosOCI");
setWidths(catalogSheet, [30, 38, 16, 20, 16, 22, 22, 18, 18]);
catalogSheet.freezePanes.freezeRows(1);

for (const sheet of workbook.worksheets.items) {
  const used = sheet.getUsedRange();
  if (used) used.format.verticalAlignment = "top";
}

await fs.mkdir(outputDir, { recursive: true });

const inspectSummary = await workbook.inspect({
  kind: "sheet,table",
  maxChars: 6000,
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
