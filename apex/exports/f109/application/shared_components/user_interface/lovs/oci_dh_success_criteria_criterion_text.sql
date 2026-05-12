prompt --application/shared_components/user_interface/lovs/oci_dh_success_criteria_criterion_text
begin
--   Manifest
--     OCI_DH_SUCCESS_CRITERIA.CRITERION_TEXT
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
 p_id=>wwv_flow_imp.id(9364193652437783)
,p_lov_name=>'OCI_DH_SUCCESS_CRITERIA.CRITERION_TEXT'
,p_source_type=>'TABLE'
,p_location=>'LOCAL'
,p_query_table=>'OCI_DH_SUCCESS_CRITERIA'
,p_return_column_name=>'CRITERION_ID'
,p_display_column_name=>'CRITERION_TEXT'
,p_default_sort_column_name=>'CRITERION_TEXT'
,p_default_sort_direction=>'ASC'
,p_version_scn=>46966369665490
);
wwv_flow_imp.component_end;
end;
/
