$ErrorActionPreference = "Stop"

$root = "C:\Users\Cesar Carrasco\Documents\New project 4"
$outDir = Join-Path $root "outputs\codex-collaboration-ppt"
$outFile = Join-Path $outDir "Como_Construi_OCI_Discovery_Hub_con_Codex_Nativo_PowerPoint.pptx"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$finalApp = Join-Path $root "outputs\apex-ui\36141022-runtime-smoke.png"
$appWizard = Join-Path $root "outputs\apex-ui\34471153-base-02-wizard.png"
$appPages = Join-Path $root "outputs\apex-ui\35328494-after-add-pages.png"
$staticFrame = Join-Path $root "outputs\technical-video\frames\scene-01.png"

function Color($hex) {
  $h = $hex.TrimStart("#")
  $r = [Convert]::ToInt32($h.Substring(0,2),16)
  $g = [Convert]::ToInt32($h.Substring(2,2),16)
  $b = [Convert]::ToInt32($h.Substring(4,2),16)
  return $r + ($g * 256) + ($b * 65536)
}

$C = @{
  Red = Color "#C74634"
  Black = Color "#161513"
  Ink = Color "#312D2A"
  Paper = Color "#F7F4F2"
  Warm = Color "#E5E1DD"
  White = Color "#FFFFFF"
  Muted = Color "#6B625D"
  Blue = Color "#2563EB"
  Green = Color "#16A34A"
  Teal = Color "#0F766E"
  Amber = Color "#D97706"
  Code = Color "#101214"
  CodeBar = Color "#202326"
}

function Add-Text($slide, [string]$text, [double]$x, [double]$y, [double]$w, [double]$h, [int]$size=18, [int]$color=$C.Ink, [bool]$bold=$false, [string]$align="left", [int]$fill=-1) {
  $box = $slide.Shapes.AddTextbox(1, $x, $y, $w, $h)
  $box.TextFrame.TextRange.Text = $text
  $box.TextFrame.TextRange.Font.Name = "Aptos"
  $box.TextFrame.TextRange.Font.Size = $size
  $box.TextFrame.TextRange.Font.Color.RGB = $color
  $box.TextFrame.TextRange.Font.Bold = [int]$bold
  $box.TextFrame.MarginLeft = 0
  $box.TextFrame.MarginRight = 0
  $box.TextFrame.MarginTop = 0
  $box.TextFrame.MarginBottom = 0
  if ($align -eq "center") { $box.TextFrame.TextRange.ParagraphFormat.Alignment = 2 }
  elseif ($align -eq "right") { $box.TextFrame.TextRange.ParagraphFormat.Alignment = 3 }
  if ($fill -ge 0) {
    $box.Fill.Visible = -1
    $box.Fill.ForeColor.RGB = $fill
    $box.Line.Visible = 0
  } else {
    $box.Fill.Visible = 0
    $box.Line.Visible = 0
  }
  return $box
}

function Add-Shape($slide, [int]$type, [double]$x, [double]$y, [double]$w, [double]$h, [int]$fill, [int]$line=$C.Warm) {
  $s = $slide.Shapes.AddShape($type, $x, $y, $w, $h)
  $s.Fill.ForeColor.RGB = $fill
  $s.Line.ForeColor.RGB = $line
  $s.Line.Weight = 0.75
  return $s
}

function Add-Header($slide, [string]$section, [string]$num) {
  Add-Shape $slide 1 0 0 960 43.5 $C.Black $C.Black | Out-Null
  Add-Text $slide "OCI Discovery Hub + Codex" 27 12 260 18 12 $C.White $true | Out-Null
  Add-Text $slide $section.ToUpper() 585 13 260 16 8 $C.Warm $true "right" | Out-Null
  Add-Text $slide $num 870 13 54 16 8 $C.Warm $true "right" | Out-Null
}

function Add-Title($slide, [string]$title, [string]$subtitle) {
  Add-Text $slide $title 48 72 690 48 28 $C.Black $true | Out-Null
  Add-Text $slide $subtitle 49 122 690 42 13 $C.Muted | Out-Null
}

function Add-Card($slide, [double]$x, [double]$y, [double]$w, [double]$h, [string]$title, [string]$body, [int]$accent) {
  Add-Shape $slide 5 $x $y $w $h $C.White $C.Warm | Out-Null
  Add-Shape $slide 1 $x $y 5 $h $accent $accent | Out-Null
  Add-Text $slide $title ($x+16) ($y+14) ($w-32) 20 14 $C.Black $true | Out-Null
  Add-Text $slide $body ($x+16) ($y+41) ($w-32) ($h-50) 9 $C.Muted | Out-Null
}

function Add-Pill($slide, [string]$text, [double]$x, [double]$y, [double]$w, [int]$fill) {
  Add-Shape $slide 5 $x $y $w 26 $fill $fill | Out-Null
  Add-Text $slide $text ($x+8) ($y+7) ($w-16) 12 8 $C.White $true "center" | Out-Null
}

function Add-Image($slide, [string]$path, [double]$x, [double]$y, [double]$w, [double]$h) {
  if (Test-Path $path) {
    $pic = $slide.Shapes.AddPicture($path, 0, -1, $x, $y, $w, $h)
    return $pic
  }
}

function Add-Notes($slide, [string]$notes) {
  try {
    $notesShape = $slide.NotesPage.Shapes.Placeholders(2)
    $notesShape.TextFrame.TextRange.Text = "NARRACION SUGERIDA PARA GRABAR CON MI VOZ:`r`n`r`n$notes"
  } catch {
    # Some PowerPoint builds expose notes placeholders differently; leave slide usable.
  }
}

function New-BlankSlide($presentation) {
  $slide = $presentation.Slides.Add($presentation.Slides.Count + 1, 12)
  $slide.FollowMasterBackground = 0
  $slide.Background.Fill.ForeColor.RGB = $C.Paper
  return $slide
}

$pp = New-Object -ComObject PowerPoint.Application
$pp.Visible = 1
$presentation = $pp.Presentations.Add()
$presentation.PageSetup.SlideWidth = 960
$presentation.PageSetup.SlideHeight = 540

# 1
$s = New-BlankSlide $presentation
Add-Header $s "historia tecnica" "1 / 10"
Add-Shape $s 5 54 92 82 44 $C.Red $C.Red | Out-Null
Add-Text $s "OCI" 54 100 82 24 24 $C.White $true "center" | Out-Null
Add-Text $s "Como construi OCI Discovery Hub con Codex" 54 164 610 78 34 $C.Black $true | Out-Null
Add-Text $s "Una historia tecnica de colaboracion: mis solicitudes, la ejecucion automatizada y el despliegue en OCI, ATP y APEX." 57 254 590 54 16 $C.Muted | Out-Null
Add-Card $s 675 112 225 86 "Narrativa" "Yo iba definiendo el objetivo y Codex iba implementando, validando y documentando." $C.Red
Add-Card $s 675 236 225 86 "Publico" "Companeros tecnicos de Oracle / OCI." $C.Teal
Add-Card $s 675 360 225 86 "Formato" "Deck editable con notas para grabar mi voz por slide." $C.Blue
Add-Notes $s "En este material quiero mostrar como use Codex como copiloto tecnico para construir una solucion real sobre OCI. Yo fui planteando las necesidades, y Codex fue creando los artefactos, conectandose al ambiente, ejecutando comandos y validando el resultado."

# 2
$s = New-BlankSlide $presentation
Add-Header $s "solicitudes iniciales" "2 / 10"
Add-Title $s "Lo que fui pidiendo paso a paso" "La conversacion empezo con un problema practico de discovery y termino en una app APEX desplegada."
$rows = @(
  @("Solicitud 1","Necesito plantillas Excel para clientes, servicios OCI y sizing.","Codex ejecuto","Creo plantillas con branding, catalogos y estructura guiada.","Resultado","Excel de discovery OCI."),
  @("Solicitud 2","Tambien necesito criterios de exito para POC/P2P.","Codex ejecuto","Creo una segunda plantilla para criterios, casos y evidencia.","Resultado","Excel POC/P2P."),
  @("Solicitud 3","Quiero una interfaz web que reuna ambas plantillas.","Codex ejecuto","Construyo una web local que captura datos y genera Excel.","Resultado","App local en localhost.")
)
for ($i=0; $i -lt $rows.Count; $i++) {
  $y = 205 + ($i*105)
  Add-Pill $s $rows[$i][0] 58 $y 96 $C.Red
  Add-Text $s $rows[$i][1] 58 ($y+38) 245 46 11 $C.Black | Out-Null
  Add-Shape $s 33 306 ($y+48) 42 22 $C.Red $C.Red | Out-Null
  Add-Pill $s $rows[$i][2] 360 $y 108 $C.Teal
  Add-Text $s $rows[$i][3] 360 ($y+38) 245 46 11 $C.Black | Out-Null
  Add-Shape $s 33 608 ($y+48) 42 22 $C.Teal $C.Teal | Out-Null
  Add-Pill $s $rows[$i][4] 662 $y 84 $C.Green
  Add-Text $s $rows[$i][5] 662 ($y+38) 245 46 11 $C.Black | Out-Null
}
Add-Notes $s "Primero pedi una forma mas ordenada de capturar informacion de clientes y workloads. Despues pedi incluir criterios de exito para pruebas POC y P2P. Codex transformo esas ideas en plantillas Excel y luego en una interfaz web local."

# 3
$s = New-BlankSlide $presentation
Add-Header $s "evolucion a oci" "3 / 10"
Add-Title $s "De local a APEX en OCI" "Despues pedi que la solucion pudiera servir a diferentes clientes desde una sola URL."
Add-Card $s 74 238 250 118 "Una sola URL" "Pedi una experiencia compartida para diferentes clientes." $C.Red
Add-Shape $s 33 345 282 45 25 $C.Red $C.Red | Out-Null
Add-Card $s 385 238 250 118 "Codex propuso" "Mover el flujo a Oracle APEX sobre Autonomous Database." $C.Teal
Add-Shape $s 33 656 282 45 25 $C.Teal $C.Teal | Out-Null
Add-Card $s 696 238 250 118 "Resultado" "Arquitectura OCI + ATP + APEX en us-ashburn-1." $C.Green
Add-Card $s 214 406 250 90 "Tooling" "OCI CLI, Terraform, SQLcl y wallet." $C.Blue
Add-Card $s 526 406 250 90 "ATP" "OCIDHAPEX con licenciamiento BYOL." $C.Amber
Add-Notes $s "Cuando pedi que una sola URL pudiera servir a distintos clientes, el camino natural fue APEX. Para eso primero habia que preparar la maquina con OCI CLI, Terraform y SQLcl, y luego crear el ATP en Ashburn con licenciamiento BYOL."

# 4
$s = New-BlankSlide $presentation
Add-Header $s "conexion a oci" "4 / 10"
Add-Title $s "Como Codex se conecto al ambiente" "La conexion no fue magica: se hizo con tooling local, wallet y scripts ejecutados desde la maquina."
Add-Shape $s 5 62 212 410 226 $C.Code $C.Code | Out-Null
Add-Text $s "Flujo de conexion" 80 230 360 20 12 $C.White $true | Out-Null
Add-Text $s "1. OCI CLI + ~/.oci/config`r`n2. Terraform en terraform/apex-adb`r`n3. Wallet ATP en C:\oci-wallet`r`n4. SQLcl con -cloudconfig`r`n5. APEX via browser automation" 80 275 360 120 11 $C.White $false | Out-Null
Add-Card $s 525 207 325 78 "Seguridad" "Las llaves y contrasenas se quedaron en archivos locales y no se exponen en el material." $C.Green
Add-Card $s 525 307 325 78 "Ejecucion" "Codex uso PowerShell, SQLcl, Terraform y navegador automatizado." $C.Blue
Add-Card $s 525 407 325 78 "Validacion" "Cada paso importante se verifico con consultas, screenshots o exports." $C.Red
Add-Notes $s "Aqui explico que Codex se conecto usando las herramientas instaladas en mi maquina. La autenticacion a OCI quedo en el config local, el acceso a base se hizo con wallet y SQLcl, y la parte visual de APEX se automatizo desde el navegador."

# 5
$s = New-BlankSlide $presentation
Add-Header $s "atp y base" "5 / 10"
Add-Title $s "Lo que Codex creo en ATP" "El ATP no solo aloja APEX: tambien contiene el schema y modelo de datos de la solucion."
Add-Card $s 58 220 250 98 "ATP" "OCIDHAPEX en us-ashburn-1, BYOL, 2 ECPU y 20 GB." $C.Red
Add-Card $s 355 220 250 98 "Schema" "OCI_DH con tablas, indices, triggers, vistas y catalogos." $C.Teal
Add-Card $s 652 220 250 98 "SQLcl" "Ejecucion de scripts y validacion de objetos instalados." $C.Blue
Add-Shape $s 5 120 360 720 118 $C.Code $C.Code | Out-Null
Add-Text $s "Validacion" 142 378 670 18 12 $C.White $true | Out-Null
Add-Text $s "APEX App: 109 - OCI Discovery Hub`r`nPaginas: 19`r`nLOVs de catalogo: 15`r`nAuth: Oracle APEX Accounts" 142 410 670 52 12 $C.White | Out-Null
Add-Notes $s "En ATP se creo el schema OCI_DH. Alli se instalaron las tablas para clientes, proyectos, aplicaciones, servicios, criterios, casos y riesgos. Tambien se instalaron vistas de soporte y catalogos para que APEX tuviera listas desplegables."

# 6
$s = New-BlankSlide $presentation
Add-Header $s "apex app builder" "6 / 10"
Add-Title $s "Creacion de la aplicacion APEX" "Codex automatizo el uso de App Builder para crear y completar la app."
Add-Image $s $appWizard 62 190 430 265 | Out-Null
Add-Image $s $appPages 520 190 380 265 | Out-Null
Add-Pill $s "New Application" 96 468 128 $C.Red
Add-Pill $s "App 109" 548 468 90 $C.Teal
Add-Pill $s "Report + Forms" 650 468 126 $C.Blue
Add-Notes $s "En APEX, Codex creo la aplicacion OCI Discovery Hub, usando el schema OCI_DH y autenticacion con Oracle APEX Accounts. Luego agrego las paginas iniciales: clientes, proyectos, resumen, aplicaciones, servicios, criterios, casos y riesgos."

# 7
$s = New-BlankSlide $presentation
Add-Header $s "pulido y resultado" "7 / 10"
Add-Title $s "De app cruda a experiencia usable" "Despues de crear paginas, Codex hizo el pulido para que fuera presentable a cliente."
Add-Image $s $finalApp 70 190 465 292 | Out-Null
Add-Card $s 570 205 270 75 "Home" "Pagina inicial con accesos por modulo." $C.Red
Add-Card $s 570 305 270 75 "LOVs" "Region OCI, servicio, criticidad, estado, evidencia y riesgos." $C.Blue
Add-Card $s 570 405 270 75 "Campos" "Etiquetas en espanol y campos tecnicos ocultos." $C.Green
Add-Notes $s "La primera version de APEX funcionaba, pero se veia muy tecnica. Codex ajusto la pagina de inicio, conecto las listas de valores a catalogos, oculto campos tecnicos y dejo una estetica mas cercana a Oracle."

# 8
$s = New-BlankSlide $presentation
Add-Header $s "resumen visual" "8 / 10"
Add-Title $s "Resumen visual del trabajo" "Version compatible para PowerPoint: usa una imagen estatica en lugar del GIF embebido."
Add-Image $s $staticFrame 170 185 620 350 | Out-Null
Add-Pill $s "GIF y MP4 disponibles como archivos separados" 318 500 330 $C.Teal
Add-Notes $s "En esta version compatible uso una imagen estatica para evitar que PowerPoint repare el archivo. Si quiero mostrar el recorrido animado, puedo abrir el GIF o el video separado durante la presentacion."

# 9
$s = New-BlankSlide $presentation
Add-Header $s "mi rol + codex" "9 / 10"
Add-Title $s "Como se dividio el trabajo" "Yo mantuve la direccion funcional y Codex ejecuto como copiloto tecnico."
Add-Card $s 70 230 250 170 "Yo defini" "Objetivo, publico, servicios a capturar, criterios de exito, region, licenciamiento y siguiente paso." $C.Red
Add-Card $s 355 230 250 170 "Codex ejecuto" "Creo archivos, scripts, Terraform, SQL, automatizacion de browser, export APEX y validaciones." $C.Teal
Add-Card $s 640 230 250 170 "Juntos iteramos" "Corregimos login, workspace, paginas APEX, formularios, branding y material de presentacion." $C.Blue
Add-Notes $s "Yo no le entregue a Codex una especificacion cerrada desde el principio. Fui iterando. Cada vez que aparecia un problema, como el login de APEX o el workspace, Codex lo diagnostico, ajusto el camino y continuo hasta dejar algo funcionando."

# 10
$s = New-BlankSlide $presentation
Add-Header $s "voz en powerpoint" "10 / 10"
Add-Title $s "Como grabar mi voz en estos slides" "El deck ya trae notas de narracion en primera persona. El audio real se graba en PowerPoint con mi voz."
Add-Card $s 74 235 250 130 "Paso 1" "Abrir PowerPoint y revisar Notas del presentador en cada slide." $C.Red
Add-Card $s 355 235 250 130 "Paso 2" "Ir a Grabar > Desde la diapositiva actual y leer la nota con mi voz." $C.Blue
Add-Card $s 636 235 250 130 "Paso 3" "Guardar como PPTX o exportar como MP4 con narracion incluida." $C.Green
Add-Text $s "Si me pasas los audios por slide, puedo incrustarlos despues en el PPT." 143 420 675 32 16 $C.Black $true "center" | Out-Null
Add-Notes $s "Para cerrar, aclaro que este PowerPoint ya tiene el texto que voy a leer. Para que tenga mi voz real, debo grabar la narracion desde PowerPoint o entregar audios por slide para que se incrusten."

if (Test-Path $outFile) { Remove-Item $outFile -Force }
$presentation.SaveAs($outFile, 24)
$presentation.Close()
$pp.Quit()

[System.Runtime.Interopservices.Marshal]::ReleaseComObject($presentation) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($pp) | Out-Null

Write-Host $outFile
