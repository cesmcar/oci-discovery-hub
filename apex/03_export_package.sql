prompt Creating OCI Discovery Hub export package

create or replace package oci_dh_export_pkg as
  procedure download_applications_xlsx(p_project_id in number);
  procedure download_services_xlsx(p_project_id in number);
  procedure download_success_criteria_xlsx(p_project_id in number);
  procedure download_test_cases_xlsx(p_project_id in number);
end oci_dh_export_pkg;
/

create or replace package body oci_dh_export_pkg as

  procedure download_query_xlsx(
    p_sql       in varchar2,
    p_filename  in varchar2
  ) is
    l_context apex_exec.t_context;
    l_export  apex_data_export.t_export;
  begin
    l_context := apex_exec.open_query_context(
      p_location  => apex_exec.c_location_local_db,
      p_sql_query => p_sql
    );

    l_export := apex_data_export.export(
      p_context   => l_context,
      p_format    => apex_data_export.c_format_xlsx,
      p_file_name => p_filename
    );

    apex_exec.close(l_context);
    apex_data_export.download(
      p_export => l_export
    );
  exception
    when others then
      if l_context is not null then
        apex_exec.close(l_context);
      end if;
      raise;
  end download_query_xlsx;

  procedure download_applications_xlsx(p_project_id in number) is
  begin
    download_query_xlsx(
      p_sql => q'[
        select
          c.client_name              as cliente,
          p.project_name             as proyecto,
          a.app_name                 as aplicacion_workload,
          a.business_unit            as unidad_negocio,
          a.environment_name         as ambiente,
          a.criticality              as criticidad,
          a.technical_owner          as dueno_tecnico,
          a.rto,
          a.rpo,
          a.dependencies             as dependencias,
          a.notes                    as notas
        from oci_dh_applications a
        join oci_dh_projects p on p.project_id = a.project_id
        join oci_dh_clients c on c.client_id = p.client_id
        where a.project_id = ]' || to_char(p_project_id) || q'[
        order by a.app_name
      ]',
      p_filename => 'oci_discovery_aplicaciones.xlsx'
    );
  end download_applications_xlsx;

  procedure download_services_xlsx(p_project_id in number) is
  begin
    download_query_xlsx(
      p_sql => q'[
        select
          c.client_name              as cliente,
          p.project_name             as proyecto,
          s.current_service          as servicio_actual,
          s.oci_category             as categoria_oci,
          s.target_oci_service       as servicio_oci_destino,
          s.cpu_count                as vcpu_ocpu,
          s.memory_gb,
          s.storage_gb,
          s.ha_required              as ha_requerido,
          s.dr_required              as dr_requerido,
          s.notes                    as notas
        from oci_dh_services s
        join oci_dh_projects p on p.project_id = s.project_id
        join oci_dh_clients c on c.client_id = p.client_id
        where s.project_id = ]' || to_char(p_project_id) || q'[
        order by s.current_service
      ]',
      p_filename => 'oci_discovery_servicios_sizing.xlsx'
    );
  end download_services_xlsx;

  procedure download_success_criteria_xlsx(p_project_id in number) is
  begin
    download_query_xlsx(
      p_sql => q'[
        select
          c.client_name              as cliente,
          p.project_name             as proyecto,
          sc.criterion_text          as criterio,
          sc.category                as categoria,
          sc.metric_name             as metrica,
          sc.target_value            as valor_objetivo,
          sc.evidence_type           as evidencia,
          sc.priority                as prioridad,
          sc.validation_owner        as responsable_validacion,
          sc.result_status           as resultado,
          sc.notes                   as notas
        from oci_dh_success_criteria sc
        join oci_dh_projects p on p.project_id = sc.project_id
        join oci_dh_clients c on c.client_id = p.client_id
        where sc.project_id = ]' || to_char(p_project_id) || q'[
        order by sc.priority, sc.criterion_id
      ]',
      p_filename => 'oci_criterios_exito.xlsx'
    );
  end download_success_criteria_xlsx;

  procedure download_test_cases_xlsx(p_project_id in number) is
  begin
    download_query_xlsx(
      p_sql => q'[
        select
          c.client_name              as cliente,
          p.project_name             as proyecto,
          tc.test_case_name          as caso_prueba,
          sc.criterion_text          as criterio_relacionado,
          tc.test_steps              as pasos,
          tc.expected_result         as resultado_esperado,
          tc.evidence_type           as evidencia,
          tc.execution_status        as estado,
          tc.notes                   as notas
        from oci_dh_test_cases tc
        left join oci_dh_success_criteria sc on sc.criterion_id = tc.criterion_id
        join oci_dh_projects p on p.project_id = tc.project_id
        join oci_dh_clients c on c.client_id = p.client_id
        where tc.project_id = ]' || to_char(p_project_id) || q'[
        order by tc.test_case_name
      ]',
      p_filename => 'oci_casos_evidencias.xlsx'
    );
  end download_test_cases_xlsx;

end oci_dh_export_pkg;
/
