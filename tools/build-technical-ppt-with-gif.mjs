import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "outputs", "technical-ppt-gif");
const SCRATCH_DIR = path.join(ROOT, "tmp", "slides", "technical-ppt-gif");
const PREVIEW_DIR = path.join(SCRATCH_DIR, "preview");
const PPTX_PATH = path.join(OUT_DIR, "OCI_Discovery_Hub_Tecnico_con_GIF.pptx");
const GIF_PATH = path.join(OUT_DIR, "oci_apex_walkthrough.gif");
const FINAL_APP = path.join(ROOT, "outputs", "apex-ui", "36141022-runtime-smoke.png");

const W = 1280;
const H = 720;
const C = {
  red: "#C74634",
  black: "#161513",
  ink: "#312D2A",
  paper: "#F7F4F2",
  warm: "#E5E1DD",
  white: "#FFFFFF",
  muted: "#6B625D",
  blue: "#2563EB",
  green: "#16A34A",
  teal: "#0F766E",
  amber: "#D97706",
};

async function readImageBlob(filePath) {
  const bytes = await fs.readFile(filePath);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function line(fill = "#00000000", width = 0) {
  return { style: "solid", fill, width };
}

function shape(slide, geometry, x, y, w, h, fill, stroke = "#00000000", strokeWidth = 0) {
  return slide.shapes.add({
    geometry,
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: line(stroke, strokeWidth),
  });
}

function text(slide, value, x, y, w, h, opts = {}) {
  const box = shape(slide, "rect", x, y, w, h, opts.fill || "#00000000", opts.stroke || "#00000000", opts.strokeWidth || 0);
  box.text = value;
  box.text.fontSize = opts.size || 22;
  box.text.typeface = opts.face || "Aptos";
  box.text.bold = Boolean(opts.bold);
  box.text.color = opts.color || C.ink;
  box.text.alignment = opts.align || "left";
  box.text.verticalAlignment = opts.valign || "top";
  box.text.insets = opts.insets || { left: 0, right: 0, top: 0, bottom: 0 };
  if (opts.autoFit) box.text.autoFit = opts.autoFit;
  return box;
}

function header(slide, label, n) {
  shape(slide, "rect", 0, 0, W, 58, C.black);
  text(slide, "OCI Discovery Hub", 36, 16, 240, 24, { color: C.white, bold: true, size: 17 });
  text(slide, label.toUpperCase(), 760, 17, 360, 22, { color: C.warm, bold: true, size: 11, align: "right" });
  text(slide, `${n} / 6`, 1160, 17, 70, 22, { color: C.warm, bold: true, size: 11, align: "right" });
}

function title(slide, main, sub) {
  text(slide, main, 64, 98, 840, 58, { size: 38, bold: true, color: C.black, face: "Aptos Display" });
  text(slide, sub, 66, 160, 900, 54, { size: 18, color: C.muted, autoFit: "shrinkText" });
}

function oracleMark(slide, x, y, scale = 1) {
  shape(slide, "roundRect", x, y, 76 * scale, 40 * scale, C.red);
  text(slide, "OCI", x, y + 4 * scale, 76 * scale, 32 * scale, {
    color: C.white,
    bold: true,
    size: 24 * scale,
    align: "center",
    valign: "middle",
  });
}

function card(slide, x, y, w, h, head, body, accent = C.red) {
  shape(slide, "roundRect", x, y, w, h, C.white, C.warm, 1);
  shape(slide, "rect", x, y, 7, h, accent);
  text(slide, head, x + 22, y + 18, w - 42, 26, { size: 18, bold: true, color: C.black });
  text(slide, body, x + 22, y + 54, w - 42, h - 66, { size: 13, color: C.muted, autoFit: "shrinkText" });
}

async function image(slide, filePath, x, y, w, h, fit = "contain") {
  const img = slide.images.add({ blob: await readImageBlob(filePath), fit, alt: path.basename(filePath) });
  img.position = { left: x, top: y, width: w, height: h };
}

function addBullets(slide, items, x, y, w, accent = C.red) {
  items.forEach((item, i) => {
    const yy = y + i * 58;
    shape(slide, "ellipse", x, yy + 5, 20, 20, accent);
    text(slide, item, x + 34, yy, w - 34, 34, { size: 17, color: C.black, autoFit: "shrinkText" });
  });
}

async function build() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(PREVIEW_DIR, { recursive: true });
  const deck = Presentation.create({ slideSize: { width: W, height: H } });
  deck.theme.colorScheme = {
    name: "OCI Technical",
    themeColors: { accent1: C.red, accent2: C.teal, bg1: C.white, bg2: C.paper, tx1: C.black, tx2: C.ink },
  };

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "material tecnico", "1");
    oracleMark(slide, 72, 118, 1.35);
    text(slide, "Proceso OCI, ATP y APEX", 72, 206, 780, 62, { size: 44, bold: true, color: C.black, face: "Aptos Display" });
    text(slide, "PowerPoint con GIF animado para explicar el despliegue tecnico de OCI Discovery Hub a equipos internos.", 76, 282, 760, 70, {
      size: 21,
      color: C.muted,
      autoFit: "shrinkText",
    });
    card(slide, 850, 140, 330, 120, "Audiencia", "Cloud Solution Engineers, arquitectos y preventa tecnica.", C.teal);
    card(slide, 850, 300, 330, 120, "Foco", "OCI CLI, Terraform, ATP, SQLcl, APEX App Builder y validacion.", C.blue);
    card(slide, 850, 460, 330, 120, "Duracion sugerida", "10 a 15 minutos con pausas para explicar cada bloque.", C.green);
    slide.speakerNotes.setText("Presenta el objetivo: explicar el proceso tecnico completo, no solo la app final.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "walkthrough animado", "2");
    title(slide, "GIF del proceso completo", "Reproduce automaticamente en modo presentacion y resume el flujo end-to-end.");
    shape(slide, "roundRect", 92, 234, 1096, 428, C.white, C.warm, 1);
    await image(slide, GIF_PATH, 108, 250, 1064, 396, "contain");
    slide.speakerNotes.setText("Usa esta slide como overview. El GIF recorre tooling, Terraform, ATP, SQLcl, APEX, paginas, pulido y app final.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "arquitectura", "3");
    title(slide, "Arquitectura implementada", "Los componentes quedan separados entre automatizacion local, base OCI y front-end APEX.");
    const nodes = [
      ["Maquina local", "OCI CLI\nTerraform\nSQLcl", C.red],
      ["OCI ATP", "OCIDHAPEX\nBYOL\nus-ashburn-1", C.blue],
      ["Schema OCI_DH", "Tablas\nVistas\nCatalogos", C.teal],
      ["APEX App 109", "Workspace\nPages\nLOVs", C.green],
      ["Usuarios", "CESAR\nClientes futuros", C.amber],
    ];
    nodes.forEach(([h, b, c], i) => {
      const x = 70 + i * 240;
      card(slide, x, 340, 205, 170, h, b, c);
      if (i < nodes.length - 1) shape(slide, "rightArrow", x + 210, 408, 40, 32, C.red);
    });
    slide.speakerNotes.setText("Explica la separacion de responsabilidades: local para automatizar, ATP para datos, APEX para UI y usuarios.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "pasos tecnicos", "4");
    title(slide, "Secuencia ejecutada", "Orden recomendado para repetir o explicar el despliegue.");
    addBullets(
      slide,
      [
        "Configurar OCI CLI y archivo .oci/config con tenancy, user, fingerprint y region.",
        "Provisionar Autonomous Database con Terraform en us-ashburn-1.",
        "Descargar wallet y conectar con SQLcl al servicio ocidhapex_low.",
        "Crear schema OCI_DH, tablas, vistas, catalogos y paquete de exportacion.",
        "Crear workspace APEX, usuarios y aplicacion 109 OCI Discovery Hub.",
        "Pulir UX: home, labels, LOVs, campos tecnicos ocultos y export final.",
      ],
      110,
      290,
      1040,
      C.red,
    );
    slide.speakerNotes.setText("Esta slide sirve como checklist tecnico para explicar el proceso paso a paso.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "resultado", "5");
    title(slide, "Aplicacion final validada", "Runtime APEX con home tecnico y accesos por modulo.");
    shape(slide, "roundRect", 94, 240, 760, 410, C.white, C.warm, 1);
    await image(slide, FINAL_APP, 110, 256, 728, 378, "contain");
    card(slide, 900, 286, 290, 95, "App ID", "109", C.red);
    card(slide, 900, 416, 290, 95, "Paginas", "19", C.blue);
    card(slide, 900, 546, 290, 95, "LOVs", "15 catalogos compartidos", C.green);
    slide.speakerNotes.setText("Muestra la app corriendo y resume los indicadores validados por SQLcl.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "siguientes pasos", "6");
    title(slide, "Para llevarlo a uso real", "La base tecnica esta lista; estos son los pendientes naturales para la siguiente iteracion.");
    card(slide, 96, 300, 320, 150, "Seguridad multi-cliente", "Filtrar datos por cliente, usuario o tenant logico.", C.red);
    card(slide, 480, 300, 320, 150, "Exportacion Excel", "Botones por proyecto para discovery, sizing y criterios.", C.blue);
    card(slide, 864, 300, 320, 150, "Gobierno operativo", "Backups, costos, naming, roles y auditoria.", C.teal);
    card(slide, 288, 500, 320, 130, "CI/CD APEX", "Mantener install.sql versionado y automatizar despliegue.", C.amber);
    card(slide, 672, 500, 320, 130, "Demo con datos", "Crear dataset demo para presentaciones y workshops.", C.green);
    slide.speakerNotes.setText("Cierra con la ruta de madurez: seguridad, exportaciones, operacion y datos demo.");
  }

  for (let i = 0; i < deck.slides.items.length; i += 1) {
    const preview = await deck.export({ slide: deck.slides.items[i], format: "png", scale: 1 });
    await fs.writeFile(path.join(PREVIEW_DIR, `slide-${String(i + 1).padStart(2, "0")}.png`), new Uint8Array(await preview.arrayBuffer()));
  }

  const pptx = await PresentationFile.exportPptx(deck);
  await pptx.save(PPTX_PATH);
  console.log(PPTX_PATH);
}

await build();
