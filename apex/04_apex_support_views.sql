prompt Creating OCI Discovery Hub APEX support views

create or replace view oci_dh_project_summary_v as
select
  p.project_id,
  c.client_id,
  c.client_name,
  c.industry,
  c.country_region,
  p.project_name,
  p.project_type,
  p.status,
  p.target_date,
  count(distinct a.application_id) as application_count,
  count(distinct s.service_id) as service_count,
  count(distinct sc.criterion_id) as success_criteria_count,
  count(distinct tc.test_case_id) as test_case_count,
  count(distinct r.risk_id) as risk_count
from oci_dh_projects p
join oci_dh_clients c
  on c.client_id = p.client_id
left join oci_dh_applications a
  on a.project_id = p.project_id
left join oci_dh_services s
  on s.project_id = p.project_id
left join oci_dh_success_criteria sc
  on sc.project_id = p.project_id
left join oci_dh_test_cases tc
  on tc.project_id = p.project_id
left join oci_dh_risks r
  on r.project_id = p.project_id
group by
  p.project_id,
  c.client_id,
  c.client_name,
  c.industry,
  c.country_region,
  p.project_name,
  p.project_type,
  p.status,
  p.target_date;

create or replace view oci_dh_dashboard_metrics_v as
select 'Clientes' as metric_label, count(*) as metric_value, 'fa-building-o' as icon_css_classes, 10 as sort_order
from oci_dh_clients
union all
select 'Proyectos', count(*), 'fa-folder-open-o', 20
from oci_dh_projects
union all
select 'Aplicaciones', count(*), 'fa-cubes', 30
from oci_dh_applications
union all
select 'Servicios OCI', count(*), 'fa-cloud', 40
from oci_dh_services
union all
select 'Criterios pendientes', count(*), 'fa-check-square-o', 50
from oci_dh_success_criteria
where coalesce(result_status, 'Pendiente') in ('Pendiente', 'No iniciado')
union all
select 'Riesgos abiertos', count(*), 'fa-warning', 60
from oci_dh_risks
where coalesce(status, 'No iniciado') not in ('Cerrado', 'Mitigado');

create or replace view oci_dh_export_actions_v as
select
  p.project_id,
  c.client_name,
  p.project_name,
  'Aplicaciones' as export_name,
  'oci_dh_export_pkg.download_applications_xlsx(:PXX_PROJECT_ID);' as plsql_call,
  10 as sort_order
from oci_dh_projects p
join oci_dh_clients c on c.client_id = p.client_id
union all
select
  p.project_id,
  c.client_name,
  p.project_name,
  'Servicios y sizing',
  'oci_dh_export_pkg.download_services_xlsx(:PXX_PROJECT_ID);',
  20
from oci_dh_projects p
join oci_dh_clients c on c.client_id = p.client_id
union all
select
  p.project_id,
  c.client_name,
  p.project_name,
  'Criterios de exito',
  'oci_dh_export_pkg.download_success_criteria_xlsx(:PXX_PROJECT_ID);',
  30
from oci_dh_projects p
join oci_dh_clients c on c.client_id = p.client_id
union all
select
  p.project_id,
  c.client_name,
  p.project_name,
  'Casos de prueba',
  'oci_dh_export_pkg.download_test_cases_xlsx(:PXX_PROJECT_ID);',
  40
from oci_dh_projects p
join oci_dh_clients c on c.client_id = p.client_id;

prompt Support views created
