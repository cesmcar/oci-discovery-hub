prompt Seeding OCI Discovery Hub catalogs

merge into oci_dh_catalogs c
using (
  select 'ENVIRONMENT' catalog_type, 'Produccion' display_value, 'Produccion' return_value, 10 sort_order from dual union all
  select 'ENVIRONMENT', 'Preproduccion', 'Preproduccion', 20 from dual union all
  select 'ENVIRONMENT', 'QA', 'QA', 30 from dual union all
  select 'ENVIRONMENT', 'Desarrollo', 'Desarrollo', 40 from dual union all
  select 'ENVIRONMENT', 'DR', 'DR', 50 from dual union all
  select 'CRITICALITY', 'Critica', 'Critica', 10 from dual union all
  select 'CRITICALITY', 'Alta', 'Alta', 20 from dual union all
  select 'CRITICALITY', 'Media', 'Media', 30 from dual union all
  select 'CRITICALITY', 'Baja', 'Baja', 40 from dual union all
  select 'YES_NO', 'Si', 'Si', 10 from dual union all
  select 'YES_NO', 'No', 'No', 20 from dual union all
  select 'YES_NO', 'N/A', 'N/A', 30 from dual union all
  select 'YES_NO', 'Por definir', 'Por definir', 40 from dual union all
  select 'OCI_CATEGORY', 'Compute', 'Compute', 10 from dual union all
  select 'OCI_CATEGORY', 'Containers & Serverless', 'Containers & Serverless', 20 from dual union all
  select 'OCI_CATEGORY', 'Database', 'Database', 30 from dual union all
  select 'OCI_CATEGORY', 'Storage', 'Storage', 40 from dual union all
  select 'OCI_CATEGORY', 'Networking', 'Networking', 50 from dual union all
  select 'OCI_CATEGORY', 'Security, Identity & Compliance', 'Security, Identity & Compliance', 60 from dual union all
  select 'OCI_CATEGORY', 'Observability & Management', 'Observability & Management', 70 from dual union all
  select 'OCI_CATEGORY', 'Analytics & Data', 'Analytics & Data', 80 from dual union all
  select 'OCI_CATEGORY', 'Migration & Hybrid', 'Migration & Hybrid', 90 from dual union all
  select 'OCI_CATEGORY', 'Other / Por definir', 'Other / Por definir', 100 from dual union all
  select 'OCI_SERVICE', 'Compute', 'Compute', 10 from dual union all
  select 'OCI_SERVICE', 'Oracle Kubernetes Engine (OKE)', 'Oracle Kubernetes Engine (OKE)', 20 from dual union all
  select 'OCI_SERVICE', 'Functions', 'Functions', 30 from dual union all
  select 'OCI_SERVICE', 'Autonomous AI Database', 'Autonomous AI Database', 40 from dual union all
  select 'OCI_SERVICE', 'Base Database Service', 'Base Database Service', 50 from dual union all
  select 'OCI_SERVICE', 'Exadata Database Service', 'Exadata Database Service', 60 from dual union all
  select 'OCI_SERVICE', 'MySQL HeatWave', 'MySQL HeatWave', 70 from dual union all
  select 'OCI_SERVICE', 'Object Storage', 'Object Storage', 80 from dual union all
  select 'OCI_SERVICE', 'Block Volume', 'Block Volume', 90 from dual union all
  select 'OCI_SERVICE', 'File Storage', 'File Storage', 100 from dual union all
  select 'OCI_SERVICE', 'Virtual Cloud Network (VCN)', 'Virtual Cloud Network (VCN)', 110 from dual union all
  select 'OCI_SERVICE', 'Load Balancer', 'Load Balancer', 120 from dual union all
  select 'OCI_SERVICE', 'FastConnect', 'FastConnect', 130 from dual union all
  select 'OCI_SERVICE', 'VPN Connect', 'VPN Connect', 140 from dual union all
  select 'OCI_SERVICE', 'Web Application Firewall (WAF)', 'Web Application Firewall (WAF)', 150 from dual union all
  select 'OCI_SERVICE', 'Vault', 'Vault', 160 from dual union all
  select 'OCI_SERVICE', 'Monitoring', 'Monitoring', 170 from dual union all
  select 'OCI_SERVICE', 'Logging', 'Logging', 180 from dual union all
  select 'OCI_SERVICE', 'Database Migration', 'Database Migration', 190 from dual union all
  select 'OCI_SERVICE', 'Cloud Migrations', 'Cloud Migrations', 200 from dual union all
  select 'PRIORITY', 'Must have', 'Must have', 10 from dual union all
  select 'PRIORITY', 'Should have', 'Should have', 20 from dual union all
  select 'PRIORITY', 'Could have', 'Could have', 30 from dual union all
  select 'PRIORITY', 'Nice to have', 'Nice to have', 40 from dual union all
  select 'RESULT', 'Pendiente', 'Pendiente', 10 from dual union all
  select 'RESULT', 'Cumple', 'Cumple', 20 from dual union all
  select 'RESULT', 'Cumple con observaciones', 'Cumple con observaciones', 30 from dual union all
  select 'RESULT', 'No cumple', 'No cumple', 40 from dual union all
  select 'RESULT', 'No aplica', 'No aplica', 50 from dual union all
  select 'OWNER', 'Cliente', 'Cliente', 10 from dual union all
  select 'OWNER', 'Oracle', 'Oracle', 20 from dual union all
  select 'OWNER', 'Partner', 'Partner', 30 from dual union all
  select 'OWNER', 'Compartido', 'Compartido', 40 from dual union all
  select 'OWNER', 'Por definir', 'Por definir', 50 from dual union all
  select 'EVIDENCE', 'Captura pantalla', 'Captura pantalla', 10 from dual union all
  select 'EVIDENCE', 'Reporte', 'Reporte', 20 from dual union all
  select 'EVIDENCE', 'Log', 'Log', 30 from dual union all
  select 'EVIDENCE', 'Dashboard', 'Dashboard', 40 from dual union all
  select 'EVIDENCE', 'Acta', 'Acta', 50 from dual union all
  select 'EVIDENCE', 'Documento tecnico', 'Documento tecnico', 60 from dual union all
  select 'STATUS', 'No iniciado', 'No iniciado', 10 from dual union all
  select 'STATUS', 'En preparacion', 'En preparacion', 20 from dual union all
  select 'STATUS', 'En ejecucion', 'En ejecucion', 30 from dual union all
  select 'STATUS', 'Pendiente evidencia', 'Pendiente evidencia', 40 from dual union all
  select 'STATUS', 'Completado', 'Completado', 50 from dual union all
  select 'STATUS', 'Bloqueado', 'Bloqueado', 60 from dual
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
