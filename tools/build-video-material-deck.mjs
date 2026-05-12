import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "outputs", "video-material");
const SCRATCH_DIR = path.join(ROOT, "tmp", "slides", "oci-discovery-video");
const PREVIEW_DIR = path.join(SCRATCH_DIR, "preview");
const OUTPUT = path.join(OUT_DIR, "OCI_Discovery_Hub_Guia_Video.pptx");

const W = 1280;
const H = 720;
const ORACLE_RED = "#C74634";
const INK = "#312D2A";
const BLACK = "#161513";
const PAPER = "#F7F4F2";
const WARM = "#E5E1DD";
const MUTED = "#6B625D";
const WHITE = "#FFFFFF";
const TEAL = "#0F766E";
const BLUE = "#2563EB";
const AMBER = "#D97706";
const GREEN = "#16A34A";

const FONT_HEAD = "Aptos Display";
const FONT_BODY = "Aptos";

const finalApexShot = path.join(ROOT, "outputs", "apex-ui", "36141022-runtime-smoke.png");
const localWebShot = path.join(OUT_DIR, "local-web-app.png");

const slides = [
  {
    kicker: "VIDEO WALKTHROUGH",
    title: "OCI Discovery Hub",
    subtitle: "De plantillas Excel a una aplicacion APEX en OCI para discovery, sizing y criterios de exito.",
    notes:
      "Abrimos explicando que este video recorre todo lo construido: primero las plantillas Excel, luego la interfaz web local, y finalmente la aplicacion APEX desplegada en OCI.",
  },
  {
    kicker: "01  PUNTO DE PARTIDA",
    title: "El problema que resolvimos",
    subtitle: "Los clientes necesitaban capturar informacion corporativa, aplicaciones, servicios OCI y criterios de exito sin depender de correos o formatos sueltos.",
    cards: [
      ["Discovery corporativo", "Cliente, industria, contactos, region objetivo y alcance."],
      ["Servicios y sizing", "Maquinas virtuales, bases de datos, red, CPU, memoria y almacenamiento."],
      ["POC / P2P", "Criterios, metricas, evidencia, responsables y resultado esperado."],
    ],
    notes:
      "Aqui contamos la necesidad inicial: estandarizar la captura. La clave es que la informacion no sea un correo libre, sino un flujo guiado que se pueda reutilizar.",
  },
  {
    kicker: "02  EXCEL DISCOVERY",
    title: "Primera plantilla: Discovery y migracion OCI",
    subtitle: "Creamos un Excel amigable con colores corporativos, estructura por secciones y catalogos para servicios OCI.",
    cards: [
      ["Cliente", "Datos corporativos, contactos, objetivo de negocio y restricciones."],
      ["Aplicaciones", "Ambiente, criticidad, RTO/RPO, dependencias y notas."],
      ["Servicios", "Servicio actual, servicio OCI destino, CPU, memoria, almacenamiento, HA y DR."],
    ],
    notes:
      "Mostramos que el primer entregable fue una plantilla Excel. Explicamos las pestanas principales y por que se separo cliente, aplicaciones y servicios.",
  },
  {
    kicker: "03  EXCEL POC / P2P",
    title: "Segunda plantilla: criterios de exito",
    subtitle: "La prueba tecnica necesitaba una forma clara de definir cuando una POC o P2P se considera exitosa.",
    cards: [
      ["Criterios", "Que se valida, categoria, metrica y valor objetivo."],
      ["Casos de prueba", "Pasos, resultado esperado, estado de ejecucion y evidencia."],
      ["Cierre", "Resultado, decision, observaciones y responsable de validacion."],
    ],
    notes:
      "En esta parte enfatizamos que la prueba no se debe evaluar al final con percepciones. Los criterios de exito se acuerdan desde el inicio.",
  },
  {
    kicker: "04  INTERFAZ LOCAL",
    title: "Un solo punto de captura local",
    subtitle: "Luego unificamos ambas plantillas en una interfaz web local que captura la informacion y genera el Excel.",
    image: localWebShot,
    notes:
      "Aqui mostramos la captura de la web local. Recorremos el menu: cliente, discovery OCI, servicios y sizing, criterios POC/P2P, casos y plantillas Excel.",
  },
  {
    kicker: "05  EVOLUCION",
    title: "De archivo local a plataforma en OCI",
    subtitle: "La siguiente decision fue llevar el flujo a APEX para que una sola URL sirva a diferentes clientes.",
    flow: [
      ["Excel", "Plantillas"],
      ["Web local", "Captura"],
      ["OCI ATP", "Base"],
      ["APEX", "Aplicacion"],
      ["Clientes", "URL unica"],
    ],
    notes:
      "Explicamos la evolucion. Excel fue util como arranque, la web local valido la experiencia, y APEX permite compartir una URL centralizada.",
  },
  {
    kicker: "06  TOOLING",
    title: "Preparacion de la maquina",
    subtitle: "Instalamos y configuramos las herramientas necesarias para crear y operar recursos en OCI.",
    cards: [
      ["OCI CLI", "Conexion con tenancy, region us-ashburn-1 y archivo .oci/config."],
      ["Terraform", "Provisionamiento reproducible de ATP y recursos base."],
      ["SQLcl", "Conexion al Autonomous Database, ejecucion de scripts y export de APEX."],
    ],
    notes:
      "Aqui mostramos el prerequisito tecnico: herramientas instaladas en la maquina. No hace falta entrar en cada comando, solo explicar el rol de cada herramienta.",
  },
  {
    kicker: "07  OCI + APEX",
    title: "Provisionamiento en OCI",
    subtitle: "Creamos un Autonomous Database para APEX y dejamos el workspace listo para construir la aplicacion.",
    metrics: [
      ["ATP", "OCIDHAPEX en us-ashburn-1"],
      ["BYOL", "Licenciamiento solicitado"],
      ["APEX", "Workspace OCI_DISCOVERY_HUB"],
      ["Schema", "OCI_DH como owner de datos"],
    ],
    notes:
      "Narramos que se creo el ATP, se trabajo en Ashburn, se configuro BYOL y se preparo el workspace APEX con el schema OCI_DH.",
  },
  {
    kicker: "08  MODELO DE DATOS",
    title: "Estructura que soporta la aplicacion",
    subtitle: "Convertimos la informacion de Excel en tablas, vistas y catalogos reutilizables.",
    cards: [
      ["Tablas principales", "Clientes, proyectos, aplicaciones, servicios, criterios, casos y riesgos."],
      ["Vistas", "Metricas de dashboard y resumen consolidado de proyectos."],
      ["Catalogos", "Regiones OCI, servicios, criticidad, estado, evidencia y prioridades."],
    ],
    notes:
      "Aqui explicamos que APEX no es solo pantalla: debajo hay un modelo de datos. Los catalogos permiten desplegables y evitan captura desordenada.",
  },
  {
    kicker: "09  APP BUILDER",
    title: "Construccion de paginas APEX",
    subtitle: "Creamos la aplicacion OCI Discovery Hub y agregamos las paginas iniciales del flujo.",
    pages: ["Inicio", "Clientes", "Proyectos", "Resumen", "Aplicaciones", "Servicios", "Criterios", "Casos", "Riesgos"],
    notes:
      "En el video contamos que se uso App Builder, New Application, schema OCI_DH, Universal Theme y autenticacion con APEX Accounts. Despues se agregaron las paginas.",
  },
  {
    kicker: "10  PULIDO CLIENTE",
    title: "Pulimos la experiencia para cliente",
    subtitle: "Mejoramos formularios, etiquetas, listas desplegables y branding para que la app no se sienta como una tabla tecnica.",
    image: finalApexShot,
    notes:
      "Mostramos la app final. Mencionamos la pagina inicial con accesos rapidos, la barra oscura con acento Oracle, formularios en espanol y campos tecnicos ocultos.",
  },
  {
    kicker: "11  CIERRE",
    title: "Que queda para la siguiente version",
    subtitle: "La base esta lista. El siguiente paso es preparar la app para uso real con clientes.",
    cards: [
      ["Seguridad por cliente", "Cada cliente debe ver solo su informacion y proyectos."],
      ["Exportacion Excel", "Botones por proyecto para descargar discovery, sizing y criterios."],
      ["Demo grabada", "Usar esta presentacion como guion y hacer una navegacion real por la app."],
    ],
    notes:
      "Cerramos con los siguientes pasos. Recomendamos grabar primero esta historia, luego hacer una demo corta navegando por APEX y exportando informacion.",
  },
];

async function readImageBlob(imagePath) {
  const bytes = await fs.readFile(imagePath);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function line(fill = "#00000000", width = 0) {
  return { style: "solid", fill, width };
}

function addShape(slide, geometry, left, top, width, height, fill, stroke = "#00000000", strokeWidth = 0) {
  return slide.shapes.add({
    geometry,
    position: { left, top, width, height },
    fill,
    line: line(stroke, strokeWidth),
  });
}

function addText(slide, text, left, top, width, height, opts = {}) {
  const shape = addShape(slide, "rect", left, top, width, height, opts.fill || "#00000000", opts.stroke || "#00000000", opts.strokeWidth || 0);
  shape.text = text;
  shape.text.fontSize = opts.size || 24;
  shape.text.typeface = opts.face || FONT_BODY;
  shape.text.color = opts.color || INK;
  shape.text.bold = Boolean(opts.bold);
  shape.text.alignment = opts.align || "left";
  shape.text.verticalAlignment = opts.valign || "top";
  shape.text.insets = opts.insets || { left: 0, right: 0, top: 0, bottom: 0 };
  if (opts.autoFit) shape.text.autoFit = opts.autoFit;
  return shape;
}

function addOracleMark(slide, left, top, small = false) {
  const w = small ? 78 : 112;
  const h = small ? 42 : 54;
  addShape(slide, "roundRect", left, top, w, h, ORACLE_RED, "#00000000", 0);
  addText(slide, "OCI", left, top + (small ? 4 : 7), w, h - 6, {
    size: small ? 25 : 34,
    bold: true,
    color: WHITE,
    align: "center",
    valign: "middle",
  });
}

function addHeader(slide, data, index) {
  addShape(slide, "rect", 0, 0, W, 56, BLACK, "#00000000", 0);
  addText(slide, "OCI Discovery Hub", 42, 15, 300, 26, { size: 18, bold: true, color: WHITE, valign: "middle" });
  addText(slide, data.kicker, 870, 17, 330, 24, { size: 12, bold: true, color: "#E5E1DD", align: "right" });
  addText(slide, `${String(index).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`, 1200, 17, 56, 24, {
    size: 12,
    bold: true,
    color: "#E5E1DD",
    align: "right",
  });
}

function addTitle(slide, title, subtitle) {
  addText(slide, title, 64, 92, 780, 72, { size: 40, bold: true, face: FONT_HEAD, color: BLACK });
  addText(slide, subtitle, 66, 166, 760, 58, { size: 19, color: MUTED, autoFit: "shrinkText" });
}

function addCard(slide, left, top, width, height, title, body, accent = ORACLE_RED) {
  addShape(slide, "roundRect", left, top, width, height, WHITE, WARM, 1.1);
  addShape(slide, "rect", left, top, 7, height, accent, "#00000000", 0);
  addText(slide, title, left + 24, top + 20, width - 44, 30, { size: 20, bold: true, color: BLACK });
  addText(slide, body, left + 24, top + 60, width - 44, height - 76, { size: 16, color: MUTED, autoFit: "shrinkText" });
}

function addCardsSlide(slide, data) {
  const colors = [ORACLE_RED, TEAL, BLUE, AMBER];
  data.cards.forEach((card, i) => {
    const x = 84 + (i % 3) * 372;
    const y = 330 + Math.floor(i / 3) * 160;
    addCard(slide, x, y, 330, 128, card[0], card[1], colors[i % colors.length]);
  });
}

function addFakeExcel(slide, left, top, width, height, title, headers) {
  addShape(slide, "roundRect", left, top, width, height, WHITE, WARM, 1.2);
  addShape(slide, "rect", left, top, width, 46, BLACK, "#00000000", 0);
  addText(slide, title, left + 18, top + 12, width - 36, 24, { size: 17, bold: true, color: WHITE, valign: "middle" });
  const colW = (width - 36) / headers.length;
  headers.forEach((header, i) => {
    const x = left + 18 + i * colW;
    addShape(slide, "rect", x, top + 68, colW, 36, ORACLE_RED, WHITE, 1);
    addText(slide, header, x + 7, top + 76, colW - 14, 20, { size: 10, bold: true, color: WHITE, align: "center", valign: "middle" });
    for (let r = 0; r < 4; r += 1) {
      addShape(slide, "rect", x, top + 104 + r * 34, colW, 34, r % 2 ? "#FAFAFA" : "#F5F4F2", WHITE, 1);
    }
  });
}

async function addImage(slide, imagePath, left, top, width, height, fit = "cover") {
  try {
    const image = slide.images.add({ blob: await readImageBlob(imagePath), fit, alt: path.basename(imagePath) });
    image.position = { left, top, width, height };
  } catch {
    addShape(slide, "roundRect", left, top, width, height, "#F5F4F2", WARM, 1);
    addText(slide, "Captura no disponible", left + 20, top + 20, width - 40, 40, { size: 18, color: MUTED });
  }
}

function addFlow(slide, data) {
  const startX = 72;
  const y = 372;
  const boxW = 190;
  const gap = 42;
  data.flow.forEach(([label, body], i) => {
    const x = startX + i * (boxW + gap);
    addShape(slide, "roundRect", x, y, boxW, 118, WHITE, WARM, 1.2);
    addText(slide, label, x + 18, y + 24, boxW - 36, 28, { size: 22, bold: true, color: BLACK, align: "center" });
    addText(slide, body, x + 18, y + 60, boxW - 36, 24, { size: 15, color: MUTED, align: "center" });
    if (i < data.flow.length - 1) {
      addShape(slide, "rightArrow", x + boxW + 10, y + 42, gap - 20, 34, ORACLE_RED, "#00000000", 0);
    }
  });
}

function addMetrics(slide, data) {
  data.metrics.forEach(([metric, label], i) => {
    const x = 92 + (i % 4) * 284;
    const y = 350;
    addShape(slide, "roundRect", x, y, 248, 132, WHITE, WARM, 1.2);
    addShape(slide, "rect", x, y, 248, 8, [ORACLE_RED, TEAL, BLUE, AMBER][i], "#00000000", 0);
    addText(slide, metric, x + 22, y + 32, 204, 36, { size: 25, bold: true, color: BLACK, align: "center", autoFit: "shrinkText" });
    addText(slide, label, x + 20, y + 78, 208, 28, { size: 15, color: MUTED, align: "center", autoFit: "shrinkText" });
  });
}

function addPagesGrid(slide, pages) {
  pages.forEach((name, i) => {
    const x = 104 + (i % 3) * 340;
    const y = 300 + Math.floor(i / 3) * 78;
    addShape(slide, "roundRect", x, y, 292, 50, WHITE, WARM, 1);
    addText(slide, name, x + 16, y + 14, 230, 22, { size: 18, bold: true, color: BLACK, valign: "middle" });
    addText(slide, String(i + 1), x + 246, y + 10, 30, 30, { size: 14, bold: true, color: WHITE, fill: ORACLE_RED, align: "center", valign: "middle" });
  });
}

async function buildDeck() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(PREVIEW_DIR, { recursive: true });

  const presentation = Presentation.create({ slideSize: { width: W, height: H } });
  presentation.theme.colorScheme = {
    name: "OCI Discovery Hub",
    themeColors: { accent1: ORACLE_RED, accent2: TEAL, bg1: WHITE, bg2: PAPER, tx1: BLACK, tx2: INK },
  };

  for (const [idx, data] of slides.entries()) {
    const slideNo = idx + 1;
    const slide = presentation.slides.add();
    slide.background.fill = PAPER;
    addHeader(slide, data, slideNo);

    if (slideNo === 1) {
      addOracleMark(slide, 80, 124);
      addText(slide, data.title, 80, 208, 760, 92, { size: 54, bold: true, face: FONT_HEAD, color: BLACK });
      addText(slide, data.subtitle, 84, 310, 690, 88, { size: 24, color: MUTED, autoFit: "shrinkText" });
      addShape(slide, "roundRect", 840, 128, 344, 386, WHITE, WARM, 1.2);
      ["Excel", "Web local", "OCI ATP", "APEX", "URL cliente"].forEach((step, i) => {
        addText(slide, step, 894, 174 + i * 60, 210, 28, { size: 21, bold: true, color: BLACK });
        addShape(slide, "ellipse", 856, 172 + i * 60, 24, 24, i === 4 ? GREEN : ORACLE_RED, "#00000000", 0);
        if (i < 4) addShape(slide, "rect", 867, 198 + i * 60, 2, 30, WARM, "#00000000", 0);
      });
    } else {
      addTitle(slide, data.title, data.subtitle);
      if (data.image) {
        await addImage(slide, data.image, 292, 230, 760, 502, "contain");
      } else if (data.flow) {
        addFlow(slide, data);
      } else if (data.metrics) {
        addMetrics(slide, data);
      } else if (data.pages) {
        addPagesGrid(slide, data.pages);
      } else if (slideNo === 3) {
        addFakeExcel(slide, 92, 312, 500, 260, "Plantilla Discovery Migracion OCI", ["Cliente", "Aplicacion", "Servicio", "Sizing"]);
        addCardsSlide(slide, data);
      } else if (slideNo === 4) {
        addFakeExcel(slide, 92, 312, 500, 260, "Plantilla Criterios de Exito", ["Criterio", "Metrica", "Evidencia", "Resultado"]);
        addCardsSlide(slide, data);
      } else {
        addCardsSlide(slide, data);
      }
    }

    slide.speakerNotes.setText(data.notes);
  }

  const previewPaths = [];
  for (let i = 0; i < presentation.slides.items.length; i += 1) {
    const preview = await presentation.export({ slide: presentation.slides.items[i], format: "png", scale: 1 });
    const bytes = new Uint8Array(await preview.arrayBuffer());
    const previewPath = path.join(PREVIEW_DIR, `slide-${String(i + 1).padStart(2, "0")}.png`);
    await fs.writeFile(previewPath, bytes);
    previewPaths.push(previewPath);
  }

  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(OUTPUT);
  await fs.writeFile(path.join(SCRATCH_DIR, "preview-list.txt"), previewPaths.join("\n"), "utf8");
  console.log(OUTPUT);
}

await buildDeck();
