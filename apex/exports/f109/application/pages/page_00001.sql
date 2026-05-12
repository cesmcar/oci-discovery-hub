prompt --application/pages/page_00001
begin
--   Manifest
--     PAGE: 00001
--   Manifest End
wwv_flow_imp.component_begin (
 p_version_yyyy_mm_dd=>'2024.11.30'
,p_release=>'24.2.15'
,p_default_workspace_id=>9186457621082510
,p_default_application_id=>109
,p_default_id_offset=>0
,p_default_owner=>'OCI_DH'
);
wwv_flow_imp_page.create_page(
 p_id=>1
,p_name=>'Inicio'
,p_alias=>'HOME'
,p_step_title=>'OCI Discovery Hub'
,p_autocomplete_on_off=>'OFF'
,p_page_template_options=>'#DEFAULT#'
,p_protection_level=>'C'
,p_page_component_map=>'13'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>wwv_flow_imp.id(9232371645355427)
,p_plug_name=>'OCI Discovery Hub'
,p_region_template_options=>'#DEFAULT#'
,p_escape_on_http_output=>'Y'
,p_plug_template=>4501440665235496320
,p_plug_display_sequence=>10
,p_plug_display_point=>'REGION_POSITION_01'
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'<style>',
'.dh-home{max-width:1180px;margin:0 auto;padding:8px 8px 32px;}',
'.dh-title{display:flex;align-items:center;gap:18px;margin:8px 0 28px;}',
'.dh-mark{width:56px;height:56px;border-radius:6px;background:#c74634;color:#fff;display:grid;place-items:center;font-size:28px;font-weight:700;}',
'.dh-title h2{margin:0;font-size:30px;line-height:1.15;}',
'.dh-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;}',
'.dh-card{border:1px solid #d9d9d9;border-radius:8px;background:#fff;padding:18px;text-decoration:none;color:#161513;box-shadow:0 1px 2px rgba(22,21,19,.08);}',
'.dh-card:hover{border-color:#c74634;box-shadow:0 4px 14px rgba(22,21,19,.12);}',
'.dh-card strong{display:block;font-size:18px;margin-bottom:6px;}',
'.dh-card span{color:#5f5a56;font-size:13px;}',
'</style>',
'<div class="dh-home">',
'  <div class="dh-title">',
'    <div class="dh-mark">OCI</div>',
'    <h2>Discovery Hub</h2>',
'  </div>',
'  <div class="dh-grid">',
'    <a class="dh-card" href="f?p=&APP_ID.:12:&APP_SESSION."><strong>Clientes</strong><span>Informacion corporativa y contactos</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:14:&APP_SESSION."><strong>Proyectos</strong><span>Discovery, POC, P2P y pilotos</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:16:&APP_SESSION."><strong>Resumen de Proyectos</strong><span>Vista consolidada por cliente</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:18:&APP_SESSION."><strong>Aplicaciones</strong><span>Ambiente, criticidad y dependencias</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:20:&APP_SESSION."><strong>Servicios y Sizing</strong><span>Compute, memoria, red y almacenamiento</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:22:&APP_SESSION."><strong>Criterios de Exito</strong><span>Metas, evidencia y resultado</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:24:&APP_SESSION."><strong>Casos de Prueba</strong><span>Ejecucion y validacion</span></a>',
'    <a class="dh-card" href="f?p=&APP_ID.:26:&APP_SESSION."><strong>Riesgos y Supuestos</strong><span>Riesgos, mitigacion y responsables</span></a>',
'  </div>',
'</div>'))
,p_plug_query_num_rows=>15
,p_attributes=>wwv_flow_t_plugin_attributes(wwv_flow_t_varchar2(
  'expand_shortcuts', 'N',
  'output_as', 'HTML',
  'show_line_breaks', 'Y')).to_clob
);
wwv_flow_imp.component_end;
end;
/
