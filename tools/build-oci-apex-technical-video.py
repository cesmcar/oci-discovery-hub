from __future__ import annotations

import math
import textwrap
from pathlib import Path

import imageio.v2 as imageio
import numpy as np
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(r"C:\Users\Cesar Carrasco\Documents\New project 4")
OUT_DIR = ROOT / "outputs" / "technical-video"
FRAME_DIR = OUT_DIR / "frames"
VIDEO_PATH = OUT_DIR / "OCI_Discovery_Hub_Proceso_OCI_ATP_APEX.mp4"
SCRIPT_PATH = OUT_DIR / "guion_tecnico_video.md"

W, H = 1920, 1080
FPS = 30

COLORS = {
    "oracle_red": "#C74634",
    "black": "#161513",
    "ink": "#312D2A",
    "paper": "#F7F4F2",
    "white": "#FFFFFF",
    "muted": "#6B625D",
    "line": "#DED8D2",
    "blue": "#2563EB",
    "green": "#16A34A",
    "amber": "#D97706",
    "teal": "#0F766E",
    "code_bg": "#101214",
    "code_fg": "#F5F4F2",
}

FONT_DIR = Path(r"C:\Windows\Fonts")


def font(size: int, bold: bool = False, mono: bool = False) -> ImageFont.FreeTypeFont:
    if mono:
        name = "consolab.ttf" if bold else "consola.ttf"
    else:
        name = "segoeuib.ttf" if bold else "segoeui.ttf"
    return ImageFont.truetype(str(FONT_DIR / name), size=size)


F_TITLE = font(66, True)
F_H1 = font(54, True)
F_H2 = font(34, True)
F_BODY = font(30)
F_BODY_B = font(30, True)
F_SMALL = font(22)
F_SMALL_B = font(22, True)
F_CODE = font(24, mono=True)
F_CODE_SMALL = font(21, mono=True)


def ensure_dirs() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    FRAME_DIR.mkdir(parents=True, exist_ok=True)


def rounded(draw: ImageDraw.ImageDraw, xy, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def draw_header(draw: ImageDraw.ImageDraw, title: str, step: str):
    draw.rectangle((0, 0, W, 84), fill=COLORS["black"])
    draw.text((56, 24), "OCI Discovery Hub", fill=COLORS["white"], font=F_SMALL_B)
    draw.text((W - 540, 24), title.upper(), fill="#E5E1DD", font=F_SMALL_B, anchor="la")
    draw.text((W - 76, 24), step, fill="#E5E1DD", font=F_SMALL_B, anchor="ra")


def draw_oracle_mark(draw: ImageDraw.ImageDraw, x: int, y: int, scale: float = 1.0):
    ww, hh = int(118 * scale), int(58 * scale)
    rounded(draw, (x, y, x + ww, y + hh), 10, COLORS["oracle_red"])
    draw.text((x + ww / 2, y + hh / 2 - 2), "OCI", fill=COLORS["white"], font=font(int(36 * scale), True), anchor="mm")


def wrap_lines(text: str, width: int, fnt=F_BODY):
    out = []
    for para in text.split("\n"):
        if not para.strip():
            out.append("")
            continue
        avg = max(10, fnt.getlength("abcdefghijklmnopqrstuvwxyz") / 26)
        chars = max(12, int(width / avg))
        out.extend(textwrap.wrap(para, width=chars))
    return out


def draw_wrapped(draw, text: str, x: int, y: int, width: int, fnt, fill, line_gap=8, max_lines=None):
    lines = wrap_lines(text, width, fnt)
    if max_lines:
        lines = lines[:max_lines]
    yy = y
    for line in lines:
        draw.text((x, yy), line, font=fnt, fill=fill)
        yy += fnt.size + line_gap
    return yy


def draw_title(draw, title: str, subtitle: str):
    draw.text((92, 150), title, fill=COLORS["black"], font=F_H1)
    draw_wrapped(draw, subtitle, 96, 230, 1180, F_BODY, COLORS["muted"], 8, max_lines=3)


def draw_card(draw, x: int, y: int, ww: int, hh: int, title: str, body: str, accent: str):
    rounded(draw, (x, y, x + ww, y + hh), 16, COLORS["white"], COLORS["line"], 2)
    draw.rectangle((x, y, x + 10, y + hh), fill=accent)
    draw.text((x + 34, y + 28), title, fill=COLORS["black"], font=F_BODY_B)
    draw_wrapped(draw, body, x + 34, y + 82, ww - 70, F_SMALL, COLORS["muted"], 6, max_lines=4)


def fit_image(path: Path, box, cover=False) -> Image.Image:
    img = Image.open(path).convert("RGB")
    x1, y1, x2, y2 = box
    bw, bh = x2 - x1, y2 - y1
    iw, ih = img.size
    scale = max(bw / iw, bh / ih) if cover else min(bw / iw, bh / ih)
    nw, nh = int(iw * scale), int(ih * scale)
    img = img.resize((nw, nh), Image.LANCZOS)
    if cover:
        left = max(0, (nw - bw) // 2)
        top = max(0, (nh - bh) // 2)
        img = img.crop((left, top, left + bw, top + bh))
        return img
    canvas = Image.new("RGB", (bw, bh), COLORS["paper"])
    canvas.paste(img, ((bw - nw) // 2, (bh - nh) // 2))
    return canvas


def draw_screenshot(draw, frame: Image.Image, path: Path, box, label: str | None = None):
    x1, y1, x2, y2 = box
    rounded(draw, (x1 - 10, y1 - 10, x2 + 10, y2 + 10), 18, COLORS["white"], COLORS["line"], 2)
    img = fit_image(path, box, cover=False)
    frame.paste(img, (x1, y1))
    if label:
        draw.text((x1, y2 + 22), label, fill=COLORS["muted"], font=F_SMALL)


def draw_terminal(draw, x: int, y: int, ww: int, hh: int, title: str, code: str, small=False):
    rounded(draw, (x, y, x + ww, y + hh), 18, COLORS["code_bg"], "#000000", 1)
    draw.rectangle((x, y, x + ww, y + 54), fill="#202326")
    for i, c in enumerate(["#FF5F57", "#FFBD2E", "#28C840"]):
        draw.ellipse((x + 22 + i * 28, y + 19, x + 38 + i * 28, y + 35), fill=c)
    draw.text((x + 118, y + 16), title, fill="#D8D8D8", font=F_SMALL_B)
    fnt = F_CODE_SMALL if small else F_CODE
    yy = y + 78
    for raw in code.strip().splitlines():
        line = raw.rstrip()
        if len(line) > 92:
            line = line[:89] + "..."
        draw.text((x + 28, yy), line, fill=COLORS["code_fg"], font=fnt)
        yy += fnt.size + 8
        if yy > y + hh - 34:
            break


def base_frame(scene_title: str, step: str, title: str, subtitle: str) -> Image.Image:
    frame = Image.new("RGB", (W, H), COLORS["paper"])
    draw = ImageDraw.Draw(frame)
    draw_header(draw, scene_title, step)
    draw_title(draw, title, subtitle)
    return frame


def scene_cover(i, total):
    frame = base_frame(
        "PROCESO TECNICO",
        f"{i:02d}/{total:02d}",
        "Proceso OCI, ATP y APEX",
        "Video tecnico con pantallazos y evidencia real del despliegue de OCI Discovery Hub.",
    )
    d = ImageDraw.Draw(frame)
    draw_oracle_mark(d, 96, 350, 1.35)
    d.text((96, 470), "Flujo construido", fill=COLORS["black"], font=F_H2)
    steps = ["Terraform + OCI", "Autonomous Database", "SQLcl + Schema OCI_DH", "APEX Workspace", "App Builder + UX polish"]
    for idx, s in enumerate(steps):
        y = 560 + idx * 70
        d.ellipse((105, y, 137, y + 32), fill=COLORS["oracle_red"] if idx < 4 else COLORS["green"])
        if idx < len(steps) - 1:
            d.rectangle((120, y + 36, 123, y + 66), fill=COLORS["line"])
        d.text((160, y - 2), s, fill=COLORS["black"], font=F_BODY_B)
    draw_card(d, 1020, 360, 660, 250, "Audiencia", "Companeros tecnicos: cloud engineers, arquitectos y preventa tecnica.", COLORS["teal"])
    draw_card(d, 1020, 650, 660, 250, "Objetivo", "Entender que se creo, como se aprovisiono y como se valida la app en APEX.", COLORS["blue"])
    return frame


def scene_tooling(i, total):
    frame = base_frame(
        "TOOLING LOCAL",
        f"{i:02d}/{total:02d}",
        "Preparacion de la maquina",
        "Se instalo el tooling necesario para operar OCI, provisionar infraestructura y conectarse a la base.",
    )
    d = ImageDraw.Draw(frame)
    draw_terminal(
        d,
        92,
        340,
        810,
        520,
        "PowerShell - herramientas",
        r"""
oci CLI        -> Autenticacion y operaciones OCI
Terraform      -> Provisionamiento reproducible
SQLcl          -> Conexion a ATP y ejecucion SQL/APEX
~/.oci/config  -> tenancy, user, fingerprint, region
Wallet ATP     -> Conexion segura a Autonomous Database
        """,
    )
    draw_card(d, 980, 340, 740, 150, "Region objetivo", "us-ashburn-1", COLORS["oracle_red"])
    draw_card(d, 980, 530, 740, 150, "Licenciamiento", "BYOL, segun definicion del despliegue.", COLORS["amber"])
    draw_card(d, 980, 720, 740, 150, "Seguridad", "Llaves y passwords no se muestran en el material.", COLORS["green"])
    return frame


def scene_terraform(i, total):
    frame = base_frame(
        "TERRAFORM",
        f"{i:02d}/{total:02d}",
        "Definicion del Autonomous Database",
        "El recurso ATP se declaro como infraestructura versionable y reproducible.",
    )
    d = ImageDraw.Draw(frame)
    code = (ROOT / "terraform" / "apex-adb" / "main.tf").read_text(encoding="utf-8")
    draw_terminal(d, 92, 320, 980, 600, "terraform/apex-adb/main.tf", code, small=True)
    draw_card(d, 1130, 340, 620, 160, "Recurso", "oci_database_autonomous_database", COLORS["blue"])
    draw_card(d, 1130, 540, 620, 160, "Tags", "Project = OCI Discovery Hub\nManaged = Terraform", COLORS["teal"])
    draw_card(d, 1130, 740, 620, 160, "Parametros", "compute_count, storage, BYOL, free tier flag.", COLORS["oracle_red"])
    return frame


def scene_atp_summary(i, total):
    frame = base_frame(
        "OCI ATP",
        f"{i:02d}/{total:02d}",
        "ATP creado para APEX",
        "El Autonomous Database quedo como base de la aplicacion y punto de entrada a APEX.",
    )
    d = ImageDraw.Draw(frame)
    summary = """
ATP
- DB Name: OCIDHAPEX
- Display Name: OCI Discovery Hub APEX
- Region: us-ashburn-1
- Compute: 2 ECPU
- Storage: 20 GB
- License: BYOL
- OCID: ocid1.autonomousdatabase...mx6g4la

URLs
- APEX: /ords/apex
- SQL Developer Web: /ords/sql-developer
    """
    draw_terminal(d, 92, 330, 1040, 590, "deployment-summary.local.txt", summary)
    draw_card(d, 1200, 350, 520, 150, "ATP", "OCIDHAPEX", COLORS["oracle_red"])
    draw_card(d, 1200, 545, 520, 150, "APEX URL", "Disponible desde oraclecloudapps.com", COLORS["blue"])
    draw_card(d, 1200, 740, 520, 150, "Wallet", "Ruta local segura, no versionada", COLORS["green"])
    return frame


def scene_sqlcl(i, total):
    frame = base_frame(
        "SQLCL",
        f"{i:02d}/{total:02d}",
        "Conexion a ATP y validacion",
        "SQLcl permitio ejecutar scripts, crear objetos y validar metadata sin entrar manualmente a la consola.",
    )
    d = ImageDraw.Draw(frame)
    code = """
sql.exe -cloudconfig <wallet-local> OCI_DH/***@ocidhapex_low

Conectado a:
Oracle Database 19c Enterprise Edition

select application_id, application_name, alias, authentication_scheme
from apex_applications
where application_id = 109;

APPLICATION_ID  APPLICATION_NAME   ALIAS               AUTHENTICATION_SCHEME
109             OCI Discovery Hub  OCI-DISCOVERY-HUB   Oracle APEX Accounts
    """
    draw_terminal(d, 92, 320, 1150, 610, "SQLcl - conexion y consulta APEX", code, small=True)
    draw_card(d, 1300, 360, 440, 150, "Schema", "OCI_DH", COLORS["teal"])
    draw_card(d, 1300, 555, 440, 150, "App ID", "109", COLORS["oracle_red"])
    draw_card(d, 1300, 750, 440, 150, "Auth", "APEX Accounts", COLORS["blue"])
    return frame


def scene_schema(i, total):
    frame = base_frame(
        "MODELO DE DATOS",
        f"{i:02d}/{total:02d}",
        "Objetos instalados en OCI_DH",
        "El modelo lleva el contenido de las plantillas Excel a tablas, vistas, catalogos y paquete de exportacion.",
    )
    d = ImageDraw.Draw(frame)
    cards = [
        ("Tablas", "CLIENTS, PROJECTS, APPLICATIONS, SERVICES, SUCCESS_CRITERIA, TEST_CASES, RISKS", COLORS["oracle_red"]),
        ("Catalogos", "Regiones OCI, servicios, criticidad, estado, evidencia y prioridades.", COLORS["blue"]),
        ("Vistas", "DASHBOARD_METRICS_V, PROJECT_SUMMARY_V, EXPORT_ACTIONS_V.", COLORS["teal"]),
        ("Package", "OCI_DH_EXPORT_PKG para descargas y futuras exportaciones Excel.", COLORS["green"]),
    ]
    for idx, (t, b, c) in enumerate(cards):
        x = 120 + (idx % 2) * 820
        y = 340 + (idx // 2) * 250
        draw_card(d, x, y, 720, 170, t, b, c)
    return frame


def scene_workspace(i, total):
    frame = base_frame(
        "APEX WORKSPACE",
        f"{i:02d}/{total:02d}",
        "Workspace y usuarios APEX",
        "Se preparo el workspace y se asociaron usuarios con permisos de desarrollo para construir la app.",
    )
    d = ImageDraw.Draw(frame)
    code = """
Workspace: OCI_DISCOVERY_HUB
Schema:    OCI_DH

Usuarios APEX:
- CESAR   -> Developer / Admin
- OCI_DH  -> Usuario asociado al gateway y schema

Problema resuelto:
"No workspace associated" se corrigio creando/asociando
el usuario OCI_DH dentro del workspace.
    """
    draw_terminal(d, 110, 330, 980, 560, "APEX Administration", code)
    draw_card(d, 1160, 370, 560, 170, "Workspace", "OCI_DISCOVERY_HUB", COLORS["oracle_red"])
    draw_card(d, 1160, 590, 560, 170, "Schema owner", "OCI_DH", COLORS["teal"])
    return frame


def scene_app_wizard(i, total):
    frame = base_frame(
        "APEX APP BUILDER",
        f"{i:02d}/{total:02d}",
        "Creacion de la aplicacion",
        "Desde App Builder se creo OCI Discovery Hub sobre el schema OCI_DH con Universal Theme.",
    )
    d = ImageDraw.Draw(frame)
    draw_screenshot(d, frame, ROOT / "outputs" / "apex-ui" / "34471153-base-02-wizard.png", (130, 315, 1180, 900), "Wizard de creacion de aplicacion APEX")
    draw_card(d, 1260, 360, 500, 145, "Nombre", "OCI Discovery Hub", COLORS["oracle_red"])
    draw_card(d, 1260, 545, 500, 145, "Schema", "OCI_DH", COLORS["teal"])
    draw_card(d, 1260, 730, 500, 145, "Autenticacion", "Oracle APEX Accounts", COLORS["blue"])
    return frame


def scene_pages(i, total):
    frame = base_frame(
        "APEX PAGES",
        f"{i:02d}/{total:02d}",
        "Paginas iniciales agregadas",
        "Se automatizo el wizard de Create Page para crear reportes y formularios sobre tablas y vistas.",
    )
    d = ImageDraw.Draw(frame)
    draw_screenshot(d, frame, ROOT / "outputs" / "apex-ui" / "35328494-after-add-pages.png", (105, 315, 1270, 910), "Application 109 con paginas y formularios")
    pages = ["Inicio", "Clientes", "Proyectos", "Resumen", "Aplicaciones", "Servicios", "Criterios", "Casos", "Riesgos"]
    for idx, p in enumerate(pages):
        x = 1320 + (idx % 2) * 245
        y = 320 + (idx // 2) * 86
        rounded(d, (x, y, x + 210, y + 54), 10, COLORS["white"], COLORS["line"], 2)
        d.text((x + 18, y + 14), p, fill=COLORS["black"], font=F_SMALL_B)
    return frame


def scene_polish(i, total):
    frame = base_frame(
        "APEX POLISH",
        f"{i:02d}/{total:02d}",
        "Pulido tecnico y UX",
        "Se reimporto la app con etiquetas en espanol, LOVs compartidas y campos tecnicos ocultos.",
    )
    d = ImageDraw.Draw(frame)
    code = """
select count(*) pages
from apex_application_pages
where application_id = 109;
-- 19

select count(*) catalog_lovs
from apex_application_lovs
where application_id = 109
and list_of_values_name like 'CATALOG.%';
-- 15

P13_OCI_REGION         Select List  CATALOG.OCI_REGION
P21_TARGET_OCI_SERVICE Select List  CATALOG.OCI_SERVICE
P27_RISK_LEVEL         Select List  CATALOG.RISK_LEVEL
P13_CREATED_AT         Hidden
    """
    draw_terminal(d, 100, 330, 1120, 590, "SQLcl - metadata APEX validada", code, small=True)
    draw_card(d, 1290, 360, 450, 140, "Etiquetas", "Campos visibles en espanol.", COLORS["oracle_red"])
    draw_card(d, 1290, 540, 450, 140, "LOVs", "15 listas compartidas desde OCI_DH_CATALOGS.", COLORS["blue"])
    draw_card(d, 1290, 720, 450, 140, "Campos tecnicos", "created_at / updated_at ocultos.", COLORS["green"])
    return frame


def scene_final_app(i, total):
    frame = base_frame(
        "APP FINAL",
        f"{i:02d}/{total:02d}",
        "Resultado en APEX",
        "La aplicacion quedo con home tecnico, accesos por modulo, barra superior oscura y acento Oracle.",
    )
    d = ImageDraw.Draw(frame)
    draw_screenshot(d, frame, ROOT / "outputs" / "apex-ui" / "36141022-runtime-smoke.png", (220, 300, 1530, 950), "Smoke test OK: runtime de OCI Discovery Hub")
    draw_card(d, 1565, 360, 270, 140, "URL", "ords/r/.../home", COLORS["teal"])
    draw_card(d, 1565, 540, 270, 140, "Login", "CESAR / APEX", COLORS["blue"])
    draw_card(d, 1565, 720, 270, 140, "Estado", "Validado", COLORS["green"])
    return frame


def scene_export(i, total):
    frame = base_frame(
        "EXPORT / BACKUP",
        f"{i:02d}/{total:02d}",
        "Export final de APEX",
        "El resultado quedo versionado localmente como export instalable de la aplicacion.",
    )
    d = ImageDraw.Draw(frame)
    code = """
.\\apex\\export_apex_app.ps1 -ApplicationId 109

Exportando espacio de trabajo OCI_DISCOVERY_HUB
aplicacion 109: OCI Discovery Hub

Se ha creado el archivo:
apex\\exports\\f109\\install.sql

APEX export completed in:
C:\\Users\\Cesar Carrasco\\Documents\\New project 4\\apex\\exports
    """
    draw_terminal(d, 125, 330, 1120, 560, "PowerShell - export APEX", code)
    draw_card(d, 1310, 370, 450, 150, "Artefacto", "install.sql", COLORS["oracle_red"])
    draw_card(d, 1310, 570, 450, 150, "Reproducible", "Permite reinstalar o mover la app.", COLORS["teal"])
    return frame


def scene_next(i, total):
    frame = base_frame(
        "SIGUIENTES PASOS",
        f"{i:02d}/{total:02d}",
        "Que sigue para uso real",
        "La base tecnica esta lista; lo siguiente es fortalecer uso multi-cliente y operacion.",
    )
    d = ImageDraw.Draw(frame)
    draw_card(d, 135, 340, 500, 170, "Seguridad por cliente", "Filtrar datos por cliente, usuario o tenant logico.", COLORS["oracle_red"])
    draw_card(d, 710, 340, 500, 170, "Exportacion Excel", "Botones por proyecto para discovery, sizing, criterios y casos.", COLORS["blue"])
    draw_card(d, 1285, 340, 500, 170, "Demo operativa", "Crear datos de ejemplo y grabar flujo end-to-end.", COLORS["teal"])
    draw_card(d, 420, 610, 500, 170, "CI/CD APEX", "Mantener export en repositorio y automatizar despliegues.", COLORS["amber"])
    draw_card(d, 1000, 610, 500, 170, "Gobierno", "Backups, naming, costos, roles y auditoria.", COLORS["green"])
    return frame


SCENES = [
    scene_cover,
    scene_tooling,
    scene_terraform,
    scene_atp_summary,
    scene_sqlcl,
    scene_schema,
    scene_workspace,
    scene_app_wizard,
    scene_pages,
    scene_polish,
    scene_final_app,
    scene_export,
    scene_next,
]

NARRATION = [
    ("Proceso OCI, ATP y APEX", "Vamos a recorrer tecnicamente como se llevo OCI Discovery Hub desde la idea hasta APEX sobre Autonomous Database."),
    ("Tooling local", "Primero se preparo la maquina con OCI CLI, Terraform, SQLcl, wallet y configuracion OCI."),
    ("Terraform", "La base se definio con Terraform usando el recurso oci_database_autonomous_database."),
    ("ATP", "El ATP OCIDHAPEX quedo en us-ashburn-1, con BYOL, 2 ECPU, 20 GB y URL APEX."),
    ("SQLcl", "SQLcl fue el canal para ejecutar scripts, conectarse al wallet y validar metadata APEX."),
    ("Modelo de datos", "Se crearon tablas, catalogos, vistas y un paquete para soportar la aplicacion."),
    ("Workspace APEX", "Se aprovisiono el workspace OCI_DISCOVERY_HUB y se asociaron usuarios y schema OCI_DH."),
    ("App Builder", "En App Builder se creo la aplicacion OCI Discovery Hub sobre el schema OCI_DH."),
    ("Paginas", "Se agregaron reportes y formularios para clientes, proyectos, aplicaciones, servicios, criterios, casos y riesgos."),
    ("Pulido", "Se ajustaron etiquetas, listas de valores y campos tecnicos para una experiencia usable."),
    ("App final", "La app final carga correctamente y presenta una entrada simple por modulos."),
    ("Export", "La aplicacion se exporto como install.sql para respaldo y reinstalacion."),
    ("Siguientes pasos", "Para produccion, falta reforzar seguridad por cliente, exportaciones Excel y gobierno operacional."),
]


def make_frames():
    ensure_dirs()
    paths = []
    total = len(SCENES)
    for idx, scene in enumerate(SCENES, start=1):
        frame = scene(idx, total)
        path = FRAME_DIR / f"scene-{idx:02d}.png"
        frame.save(path, quality=95)
        paths.append(path)
    return paths


def encode_video(frame_paths):
    writer = imageio.get_writer(
        VIDEO_PATH,
        fps=FPS,
        codec="libx264",
        quality=8,
        macro_block_size=1,
        ffmpeg_params=["-pix_fmt", "yuv420p", "-movflags", "+faststart"],
    )
    try:
        for idx, path in enumerate(frame_paths):
            img = Image.open(path).convert("RGB")
            arr = np.asarray(img)
            duration = 7 if idx not in (0, len(frame_paths) - 1) else 6
            count = duration * FPS
            for _ in range(count):
                writer.append_data(arr)
    finally:
        writer.close()


def write_script():
    lines = ["# Guion tecnico - OCI Discovery Hub\n"]
    for idx, (title, text) in enumerate(NARRATION, start=1):
        lines.append(f"## {idx:02d}. {title}\n{text}\n")
    SCRIPT_PATH.write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    frames = make_frames()
    write_script()
    encode_video(frames)
    print(VIDEO_PATH)
    print(SCRIPT_PATH)
