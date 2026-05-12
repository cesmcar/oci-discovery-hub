prompt --application/pages/page_00000
begin
--   Manifest
--     PAGE: 00000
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
 p_id=>0
,p_name=>'Global Page'
,p_step_title=>'Global Page'
,p_autocomplete_on_off=>'OFF'
,p_page_template_options=>'#DEFAULT#'
,p_protection_level=>'D'
,p_page_component_map=>'14'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>wwv_flow_imp.id(9900000000000101)
,p_plug_name=>'OCI Discovery Hub Global Styles'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>4501440665235496320
,p_plug_display_sequence=>1
,p_plug_display_point=>'REGION_POSITION_01'
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'<style>',
':root{--dh-oracle-red:#c74634;--dh-ink:#312d2a;}',
'.t-Header-branding,.t-Header{background:var(--dh-ink)!important;}',
'.t-Header-logo-link,.t-Button--header,.t-NavigationBar-item a{color:#fff!important;}',
'.t-TreeNav .a-TreeView-content.is-current,.t-TreeNav .a-TreeView-content.is-selected{border-left-color:var(--dh-oracle-red)!important;}',
'.t-Button--hot,.a-Button--hot{background-color:var(--dh-oracle-red)!important;border-color:var(--dh-oracle-red)!important;}',
'a{color:#8f2d20;}',
'</style>'))
,p_attributes=>wwv_flow_t_plugin_attributes(wwv_flow_t_varchar2(
  'expand_shortcuts', 'N',
  'output_as', 'HTML',
  'show_line_breaks', 'N')).to_clob
);
wwv_flow_imp.component_end;
end;
/
