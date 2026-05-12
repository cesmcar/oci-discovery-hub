prompt --application/shared_components/user_interface/lovs/oci_dh_projects_project_name
begin
--   Manifest
--     OCI_DH_PROJECTS.PROJECT_NAME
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
 p_id=>wwv_flow_imp.id(9292405004432249)
,p_lov_name=>'OCI_DH_PROJECTS.PROJECT_NAME'
,p_source_type=>'TABLE'
,p_location=>'LOCAL'
,p_query_table=>'OCI_DH_PROJECTS'
,p_return_column_name=>'PROJECT_ID'
,p_display_column_name=>'PROJECT_NAME'
,p_default_sort_column_name=>'PROJECT_NAME'
,p_default_sort_direction=>'ASC'
,p_version_scn=>46966363706719
);
wwv_flow_imp.component_end;
end;
/
