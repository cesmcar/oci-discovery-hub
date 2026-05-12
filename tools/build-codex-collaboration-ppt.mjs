import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "outputs", "codex-collaboration-ppt");
const SCRATCH_DIR = path.join(ROOT, "tmp", "slides", "codex-collaboration-ppt");
const PREVIEW_DIR = path.join(SCRATCH_DIR, "preview");
const SAFE_MODE = process.env.SAFE_NO_GIF === "1";
const PPTX_PATH = path.join(
  OUT_DIR,
  SAFE_MODE
    ? "Como_Construi_OCI_Discovery_Hub_con_Codex_Compatible.pptx"
    : "Como_Construi_OCI_Discovery_Hub_con_Codex.pptx",
);

const GIF_PATH = path.join(ROOT, "outputs", "technical-ppt-gif", "oci_apex_walkthrough.gif");
const GIF_STATIC = path.join(ROOT, "outputs", "technical-video", "frames", "scene-01.png");
const FINAL_APP = path.join(ROOT, "outputs", "apex-ui", "36141022-runtime-smoke.png");
const APP_WIZARD = path.join(ROOT, "outputs", "apex-ui", "34471153-base-02-wizard.png");
const APP_PAGES = path.join(ROOT, "outputs", "apex-ui", "35328494-after-add-pages.png");
const LOCAL_WEB = path.join(ROOT, "outputs", "video-material", "local-web-app.png");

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
  softRed: "#F8E7E3",
  softBlue: "#EAF1FF",
  softGreen: "#E9F7EF",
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

async function image(slide, filePath, x, y, w, h, fit = "contain") {
  try {
    const img = slide.images.add({ blob: await readImageBlob(filePath), fit, alt: path.basename(filePath) });
    img.position = { left: x, top: y, width: w, height: h };
  } catch {
    shape(slide, "roundRect", x, y, w, h, C.white, C.warm, 1);
    text(slide, "Captura no disponible", x + 24, y + 24, w - 48, 40, { size: 18, color: C.muted });
  }
}

function header(slide, label, n) {
  shape(slide, "rect", 0, 0, W, 58, C.black);
  text(slide, "OCI Discovery Hub + Codex", 36, 16, 300, 24, { color: C.white, bold: true, size: 17 });
  text(slide, label.toUpperCase(), 780, 17, 340, 22, { color: C.warm, bold: true, size: 11, align: "right" });
  text(slide, `${n} / 10`, 1160, 17, 70, 22, { color: C.warm, bold: true, size: 11, align: "right" });
}

function title(slide, main, sub) {
  text(slide, main, 64, 96, 920, 62, { size: 38, bold: true, color: C.black, face: "Aptos Display" });
  text(slide, sub, 66, 162, 910, 54, { size: 18, color: C.muted, autoFit: "shrinkText" });
}

function oracleMark(slide, x, y, scale = 1) {
  shape(slide, "roundRect", x, y, 78 * scale, 42 * scale, C.red);
  text(slide, "OCI", x, y + 4 * scale, 78 * scale, 34 * scale, {
    color: C.white,
    bold: true,
    size: 24 * scale,
    align: "center",
    valign: "middle",
  });
}

function pill(slide, label, x, y, w, color = C.red) {
  shape(slide, "roundRect", x, y, w, 34, color, "#00000000", 0);
  text(slide, label, x + 14, y + 7, w - 28, 18, { color: C.white, bold: true, size: 12, align: "center", valign: "middle" });
}

function card(slide, x, y, w, h, head, body, accent = C.red) {
  shape(slide, "roundRect", x, y, w, h, C.white, C.warm, 1);
  shape(slide, "rect", x, y, 7, h, accent);
  text(slide, head, x + 22, y + 18, w - 42, 26, { size: 18, bold: true, color: C.black });
  text(slide, body, x + 22, y + 54, w - 42, h - 66, { size: 13, color: C.muted, autoFit: "shrinkText" });
}

function requestAction(slide, y, request, action, result, n) {
  const x1 = 78;
  const x2 = 480;
  const x3 = 882;
  pill(slide, `Solicitud ${n}`, x1, y, 128, C.red);
  text(slide, request, x1, y + 46, 320, 62, { size: 16, color: C.black, autoFit: "shrinkText" });
  shape(slide, "rightArrow", x1 + 330, y + 58, 58, 30, C.red);
  pill(slide, "Codex ejecuto", x2, y, 142, C.teal);
  text(slide, action, x2, y + 46, 320, 62, { size: 16, color: C.black, autoFit: "shrinkText" });
  shape(slide, "rightArrow", x2 + 330, y + 58, 58, 30, C.teal);
  pill(slide, "Resultado", x3, y, 112, C.green);
  text(slide, result, x3, y + 46, 320, 62, { size: 16, color: C.black, autoFit: "shrinkText" });
}

function codeBox(slide, x, y, w, h, head, lines) {
  shape(slide, "roundRect", x, y, w, h, "#101214", "#000000", 1);
  shape(slide, "rect", x, y, w, 44, "#202326");
  text(slide, head, x + 24, y + 12, w - 48, 20, { size: 14, bold: true, color: "#E5E1DD" });
  text(slide, lines, x + 24, y + 66, w - 48, h - 86, {
    size: 14,
    color: "#F7F4F2",
    face: "Consolas",
    autoFit: "shrinkText",
  });
}

function notes(slide, narration) {
  slide.speakerNotes.setText(`NARRACION SUGERIDA PARA GRABAR CON MI VOZ:\n\n${narration}`);
}

async function build() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(PREVIEW_DIR, { recursive: true });

  const deck = Presentation.create({ slideSize: { width: W, height: H } });
  deck.theme.colorScheme = {
    name: "OCI Codex Story",
    themeColors: { accent1: C.red, accent2: C.teal, bg1: C.white, bg2: C.paper, tx1: C.black, tx2: C.ink },
  };

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "historia tecnica", "1");
    oracleMark(slide, 72, 118, 1.35);
    text(slide, "Como construi OCI Discovery Hub con Codex", 72, 206, 840, 108, { size: 44, bold: true, color: C.black, face: "Aptos Display" });
    text(slide, "Una historia tecnica de colaboracion: mis solicitudes, la ejecucion automatizada y el despliegue en OCI, ATP y APEX.", 76, 326, 790, 74, {
      size: 21,
      color: C.muted,
      autoFit: "shrinkText",
    });
    card(slide, 900, 150, 300, 115, "Narrativa", "Yo iba definiendo el objetivo y Codex iba implementando, validando y documentando.", C.red);
    card(slide, 900, 315, 300, 115, "Publico", "Companeros tecnicos de Oracle / OCI.", C.teal);
    card(slide, 900, 480, 300, 115, "Formato", "Deck editable con notas para grabar mi voz por slide.", C.blue);
    notes(slide, "En este material quiero mostrar como use Codex como copiloto tecnico para construir una solucion real sobre OCI. Yo fui planteando las necesidades, y Codex fue creando los artefactos, conectandose al ambiente, ejecutando comandos y validando el resultado.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "solicitudes iniciales", "2");
    title(slide, "Lo que fui pidiendo paso a paso", "La conversacion empezo con un problema practico de discovery y termino en una app APEX desplegada.");
    requestAction(slide, 265, "Necesito plantillas Excel para clientes, servicios OCI y sizing.", "Creo plantillas con branding, catalogos y estructura guiada.", "Excel de discovery OCI.", 1);
    requestAction(slide, 405, "Tambien necesito criterios de exito para POC/P2P.", "Creo una segunda plantilla para criterios, casos y evidencia.", "Excel POC/P2P.", 2);
    requestAction(slide, 545, "Quiero una interfaz web que reuna ambas plantillas.", "Construyo una web local que captura datos y genera Excel.", "App local en localhost.", 3);
    notes(slide, "Primero pedi una forma mas ordenada de capturar informacion de clientes y workloads. Despues pedi incluir criterios de exito para pruebas POC y P2P. Codex transformo esas ideas en plantillas Excel y luego en una interfaz web local.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "evolucion a OCI", "3");
    title(slide, "De local a APEX en OCI", "Despues pedi que la solucion pudiera servir a diferentes clientes desde una sola URL.");
    requestAction(slide, 250, "Me gusto la opcion de una sola URL para varios clientes.", "Propuso mover el flujo a Oracle APEX sobre Autonomous Database.", "Arquitectura OCI + APEX.", 4);
    requestAction(slide, 390, "Instala OCI CLI, Terraform, SQLcl y ~/.oci/config.", "Preparo el tooling local y verifico conexiones.", "Maquina lista para operar OCI.", 5);
    requestAction(slide, 530, "Mantente en us-ashburn-1, BYOL y ATP.", "Uso la region y parametros definidos para crear el recurso.", "ATP OCIDHAPEX.", 6);
    notes(slide, "Cuando pedi que una sola URL pudiera servir a distintos clientes, el camino natural fue APEX. Para eso primero habia que preparar la maquina con OCI CLI, Terraform y SQLcl, y luego crear el ATP en Ashburn con licenciamiento BYOL.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "conexion a oci", "4");
    title(slide, "Como Codex se conecto al ambiente", "La conexion no fue magica: se hizo con tooling local, wallet y scripts ejecutados desde la maquina.");
    codeBox(
      slide,
      82,
      282,
      550,
      300,
      "Flujo de conexion",
      `1. OCI CLI + ~/.oci/config\n2. Terraform en terraform/apex-adb\n3. Wallet ATP en C:\\oci-wallet\n4. SQLcl con -cloudconfig\n5. APEX via browser automation`,
    );
    card(slide, 700, 275, 430, 105, "Seguridad", "Las llaves y contrasenas se quedaron en archivos locales y no se exponen en el material.", C.green);
    card(slide, 700, 410, 430, 105, "Ejecucion", "Codex uso PowerShell, SQLcl, Terraform y navegador automatizado.", C.blue);
    card(slide, 700, 545, 430, 105, "Validacion", "Cada paso importante se verifico con consultas, screenshots o exports.", C.red);
    notes(slide, "Aqui explico que Codex se conecto usando las herramientas instaladas en mi maquina. La autenticacion a OCI quedo en el config local, el acceso a base se hizo con wallet y SQLcl, y la parte visual de APEX se automatizo desde el navegador.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "atp y base", "5");
    title(slide, "Lo que Codex creo en ATP", "El ATP no solo aloja APEX: tambien contiene el schema y modelo de datos de la solucion.");
    card(slide, 78, 292, 330, 130, "ATP", "OCIDHAPEX en us-ashburn-1, BYOL, 2 ECPU y 20 GB.", C.red);
    card(slide, 475, 292, 330, 130, "Schema", "OCI_DH con tablas, indices, triggers, vistas y catalogos.", C.teal);
    card(slide, 872, 292, 330, 130, "SQLcl", "Ejecucion de scripts y validacion de objetos instalados.", C.blue);
    codeBox(
      slide,
      160,
      470,
      960,
      155,
      "Validacion",
      `APEX App: 109 - OCI Discovery Hub\nPaginas: 19\nLOVs de catalogo: 15\nAuth: Oracle APEX Accounts`,
    );
    notes(slide, "En ATP se creo el schema OCI_DH. Alli se instalaron las tablas para clientes, proyectos, aplicaciones, servicios, criterios, casos y riesgos. Tambien se instalaron vistas de soporte y catalogos para que APEX tuviera listas desplegables.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "apex app builder", "6");
    title(slide, "Creacion de la aplicacion APEX", "Codex automatizo el uso de App Builder para crear y completar la app.");
    await image(slide, APP_WIZARD, 82, 260, 560, 350, "contain");
    await image(slide, APP_PAGES, 690, 260, 500, 350, "contain");
    pill(slide, "New Application", 120, 620, 150, C.red);
    pill(slide, "App 109", 725, 620, 110, C.teal);
    pill(slide, "Report + Forms", 855, 620, 150, C.blue);
    notes(slide, "En APEX, Codex creo la aplicacion OCI Discovery Hub, usando el schema OCI_DH y autenticacion con Oracle APEX Accounts. Luego agrego las paginas iniciales: clientes, proyectos, resumen, aplicaciones, servicios, criterios, casos y riesgos.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "pulido y resultado", "7");
    title(slide, "De app cruda a experiencia usable", "Despues de crear paginas, Codex hizo el pulido para que fuera presentable a cliente.");
    await image(slide, FINAL_APP, 94, 250, 620, 390, "contain");
    card(slide, 760, 275, 360, 100, "Home", "Pagina inicial con accesos por modulo.", C.red);
    card(slide, 760, 405, 360, 100, "LOVs", "Region OCI, servicio, criticidad, estado, evidencia y riesgos.", C.blue);
    card(slide, 760, 535, 360, 100, "Campos", "Etiquetas en espanol y campos tecnicos ocultos.", C.green);
    notes(slide, "La primera version de APEX funcionaba, pero se veia muy tecnica. Codex ajusto la pagina de inicio, conecto las listas de valores a catalogos, oculto campos tecnicos y dejo una estetica mas cercana a Oracle.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "gif del proceso", "8");
    title(
      slide,
      SAFE_MODE ? "Resumen visual del trabajo" : "Resumen animado del trabajo",
      SAFE_MODE
        ? "Version compatible para PowerPoint: usa una imagen estatica en lugar del GIF embebido."
        : "Este GIF permite contar el recorrido completo sin salir del PowerPoint.",
    );
    shape(slide, "roundRect", 96, 240, 1088, 410, C.white, C.warm, 1);
    await image(slide, SAFE_MODE ? GIF_STATIC : GIF_PATH, 112, 256, 1056, 378, "contain");
    if (SAFE_MODE) {
      pill(slide, "GIF disponible como archivo separado", 430, 642, 420, C.teal);
    }
    notes(
      slide,
      SAFE_MODE
        ? "En esta version compatible uso una imagen estatica para evitar que PowerPoint repare el archivo. Si quiero mostrar el recorrido animado, puedo abrir el GIF o el video separado durante la presentacion."
        : "En esta slide uso el GIF como resumen visual. Mientras se reproduce, puedo narrar que el trabajo paso por tooling local, Terraform, ATP, SQLcl, APEX, creacion de paginas, pulido y validacion final.",
    );
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "mi rol + codex", "9");
    title(slide, "Como se dividio el trabajo", "Yo mantuve la direccion funcional y Codex ejecuto como copiloto tecnico.");
    card(slide, 92, 292, 330, 220, "Yo defini", "Objetivo, publico, servicios a capturar, criterios de exito, region, licenciamiento y siguiente paso.", C.red);
    card(slide, 475, 292, 330, 220, "Codex ejecuto", "Creo archivos, scripts, Terraform, SQL, automatizacion de browser, export APEX y validaciones.", C.teal);
    card(slide, 858, 292, 330, 220, "Juntos iteramos", "Corregimos login, workspace, paginas APEX, formularios, branding y material de presentacion.", C.blue);
    notes(slide, "Yo no le entregue a Codex una especificacion cerrada desde el principio. Fui iterando. Cada vez que aparecia un problema, como el login de APEX o el workspace, Codex lo diagnostico, ajusto el camino y continuo hasta dejar algo funcionando.");
  }

  {
    const slide = deck.slides.add();
    slide.background.fill = C.paper;
    header(slide, "voz en powerpoint", "10");
    title(slide, "Como grabar mi voz en estos slides", "El deck ya trae notas de narracion en primera persona. El audio real se graba en PowerPoint con mi voz.");
    card(slide, 98, 295, 330, 170, "Paso 1", "Abrir PowerPoint y revisar Notas del presentador en cada slide.", C.red);
    card(slide, 475, 295, 330, 170, "Paso 2", "Ir a Grabar > Desde la diapositiva actual y leer la nota con mi voz.", C.blue);
    card(slide, 852, 295, 330, 170, "Paso 3", "Guardar como PPTX o exportar como MP4 con narracion incluida.", C.green);
    text(slide, "Si me pasas los audios por slide, puedo incrustarlos despues en el PPT.", 190, 535, 900, 42, {
      size: 22,
      bold: true,
      color: C.black,
      align: "center",
    });
    notes(slide, "Para cerrar, aclaro que este PowerPoint ya tiene el texto que voy a leer. Para que tenga mi voz real, debo grabar la narracion desde PowerPoint o entregar audios por slide para que se incrusten.");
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
