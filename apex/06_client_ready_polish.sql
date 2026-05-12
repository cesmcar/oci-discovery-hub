prompt Polishing OCI Discovery Hub for client-ready APEX forms

alter table oci_dh_clients modify created_at default on null systimestamp;
alter table oci_dh_projects modify created_at default on null systimestamp;
alter table oci_dh_applications modify created_at default on null systimestamp;
alter table oci_dh_services modify created_at default on null systimestamp;
alter table oci_dh_success_criteria modify created_at default on null systimestamp;
alter table oci_dh_test_cases modify created_at default on null systimestamp;
alter table oci_dh_risks modify created_at default on null systimestamp;

merge into oci_dh_catalogs c
using (
  select 'OCI_REGION' catalog_type, 'Ashburn - us-ashburn-1' display_value, 'us-ashburn-1' return_value, 10 sort_order from dual union all
  select 'OCI_REGION', 'Phoenix - us-phoenix-1', 'us-phoenix-1', 20 from dual union all
  select 'OCI_REGION', 'Sao Paulo - sa-saopaulo-1', 'sa-saopaulo-1', 30 from dual union all
  select 'OCI_REGION', 'Santiago - sa-santiago-1', 'sa-santiago-1', 40 from dual union all
  select 'OCI_REGION', 'Bogota - sa-bogota-1', 'sa-bogota-1', 50 from dual union all
  select 'PROJECT_TYPE', 'Discovery', 'DISCOVERY', 10 from dual union all
  select 'PROJECT_TYPE', 'POC', 'POC', 20 from dual union all
  select 'PROJECT_TYPE', 'P2P', 'P2P', 30 from dual union all
  select 'PROJECT_TYPE', 'Piloto', 'PILOTO', 40 from dual union all
  select 'PROJECT_TYPE', 'Otro', 'OTRO', 50 from dual union all
  select 'SUCCESS_CATEGORY', 'Rendimiento', 'Rendimiento', 10 from dual union all
  select 'SUCCESS_CATEGORY', 'Seguridad', 'Seguridad', 20 from dual union all
  select 'SUCCESS_CATEGORY', 'Disponibilidad', 'Disponibilidad', 30 from dual union all
  select 'SUCCESS_CATEGORY', 'Operacion', 'Operacion', 40 from dual union all
  select 'SUCCESS_CATEGORY', 'Integracion', 'Integracion', 50 from dual union all
  select 'SUCCESS_CATEGORY', 'Costo', 'Costo', 60 from dual union all
  select 'RISK_TYPE', 'Tecnico', 'Tecnico', 10 from dual union all
  select 'RISK_TYPE', 'Negocio', 'Negocio', 20 from dual union all
  select 'RISK_TYPE', 'Seguridad', 'Seguridad', 30 from dual union all
  select 'RISK_TYPE', 'Operacion', 'Operacion', 40 from dual union all
  select 'RISK_TYPE', 'Dependencia', 'Dependencia', 50 from dual union all
  select 'RISK_LEVEL', 'Alto', 'Alto', 10 from dual union all
  select 'RISK_LEVEL', 'Medio', 'Medio', 20 from dual union all
  select 'RISK_LEVEL', 'Bajo', 'Bajo', 30 from dual
) s
on (c.catalog_type = s.catalog_type and c.return_value = s.return_value)
when matched then update set
  c.display_value = s.display_value,
  c.sort_order = s.sort_order,
  c.is_active = 'Y'
when not matched then insert (
  catalog_type, display_value, return_value, sort_order, is_active
) values (
  s.catalog_type, s.display_value, s.return_value, s.sort_order, 'Y'
);

commit;
