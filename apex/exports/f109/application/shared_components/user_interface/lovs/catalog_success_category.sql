prompt --application/shared_components/user_interface/lovs/catalog_success_category
begin
--   Manifest
--     CATALOG.SUCCESS_CATEGORY
--   Manifest End
wwv_flow_imp.component_begin (
 p_version_yyyy_mm_dd=>'2024.11.30'
,p_release=>'24.2.15'
,p_default_workspace_id=>9186457621082510
,p_default_application_id=>109
,p_default_id_offset=>0
,p_default_owner=>'OCI_DH'
);
wwv_flow_imp_shared.create_list_of_values(
 p_id=>wwv_flow_imp.id(9900000000000013)
,p_lov_name=>'CATALOG.SUCCESS_CATEGORY'
,p_lov_query=>wwv_flow_string.join(wwv_flow_t_varchar2(
'select display_value d, return_value r',
'from oci_dh_catalogs',
'where catalog_type = ''SUCCESS_CATEGORY''',
'  and is_active = ''Y''',
'order by sort_order, display_value'))
,p_source_type=>'SQL'
,p_location=>'LOCAL'
,p_return_column_name=>'R'
,p_display_column_name=>'D'
,p_default_sort_column_name=>'D'
,p_default_sort_direction=>'ASC'
,p_version_scn=>46966452706289
);
wwv_flow_imp.component_end;
end;
/
