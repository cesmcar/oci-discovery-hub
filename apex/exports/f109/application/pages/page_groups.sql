prompt --application/pages/page_groups
begin
--   Manifest
--     PAGE GROUPS: 109
--   Manifest End
wwv_flow_imp.component_begin (
 p_version_yyyy_mm_dd=>'2024.11.30'
,p_release=>'24.2.15'
,p_default_workspace_id=>9186457621082510
,p_default_application_id=>109
,p_default_id_offset=>0
,p_default_owner=>'OCI_DH'
);
wwv_flow_imp_page.create_page_group(
 p_id=>wwv_flow_imp.id(9224797188355385)
,p_group_name=>'Administration'
);
wwv_flow_imp.component_end;
end;
/
