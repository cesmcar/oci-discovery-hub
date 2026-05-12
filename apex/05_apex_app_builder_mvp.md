# Crear MVP en APEX App Builder

Este es el siguiente paso practico para dejar una primera app APEX usable sobre el ATP ya creado.

## Acceso

- URL APEX: `https://ARJ21CWBHL1ZQNF-OCIDHAPEX.adb.us-ashburn-1.oraclecloudapps.com/ords/apex`
- Workspace: `OCI_DISCOVERY_HUB`
- Usuario: `CESAR`
- La clave debe gestionarse localmente y no versionarse en Git.

## Crear aplicacion

1. Entra a **App Builder**.
2. Click en **Create**.
3. Elige **New Application**.
4. Nombre: `OCI Discovery Hub`.
5. Schema: `OCI_DH`.
6. Theme: **Universal Theme**.
7. Authentication: **Application Express Accounts**.

## Paginas del MVP

Crea estas paginas en el wizard inicial. Para las tablas transaccionales usa **Report with Form**; para carga rapida usa **Editable Interactive Grid** si prefieres edicion tipo Excel.

| Pagina | Tipo recomendado | Fuente |
| --- | --- | --- |
| Inicio | Dashboard / Cards | `OCI_DH_DASHBOARD_METRICS_V` |
| Clientes | Report with Form | `OCI_DH_CLIENTS` |
| Proyectos | Report with Form | `OCI_DH_PROJECTS` |
| Resumen de Proyectos | Interactive Report | `OCI_DH_PROJECT_SUMMARY_V` |
| Aplicaciones | Editable Interactive Grid | `OCI_DH_APPLICATIONS` |
| Servicios y Sizing | Editable Interactive Grid | `OCI_DH_SERVICES` |
| Criterios de Exito | Editable Interactive Grid | `OCI_DH_SUCCESS_CRITERIA` |
| Casos de Prueba | Editable Interactive Grid | `OCI_DH_TEST_CASES` |
| Riesgos y Supuestos | Editable Interactive Grid | `OCI_DH_RISKS` |
| Catalogos | Interactive Report | `OCI_DH_CATALOGS` |

## LOVs recomendadas

En **Shared Components > Lists of Values**, crea LOVs SQL con este patron:

```sql
select display_value d, return_value r
from oci_dh_catalogs
where catalog_type = 'OCI_SERVICE'
  and is_active = 'Y'
order by sort_order, display_value
```

Tipos utiles:

- `ENVIRONMENT`
- `CRITICALITY`
- `OCI_CATEGORY`
- `OCI_SERVICE`
- `YES_NO`
- `PRIORITY`
- `EVIDENCE`
- `OWNER`
- `RESULT`
- `STATUS`

## Botones XLSX

En una pagina de detalle de Proyecto, agrega botones que ejecuten procesos PL/SQL:

```plsql
oci_dh_export_pkg.download_applications_xlsx(:PXX_PROJECT_ID);
oci_dh_export_pkg.download_services_xlsx(:PXX_PROJECT_ID);
oci_dh_export_pkg.download_success_criteria_xlsx(:PXX_PROJECT_ID);
oci_dh_export_pkg.download_test_cases_xlsx(:PXX_PROJECT_ID);
```

Reemplaza `PXX_PROJECT_ID` por el item real de la pagina, por ejemplo `P3_PROJECT_ID`.

## Branding Oracle

En **Shared Components > User Interface Attributes**:

- Application Name: `OCI Discovery Hub`
- Logo Type: Text or Image
- Logo Text: `OCI Discovery Hub`
- Theme Style: usa un estilo claro y cambia el color principal a rojo Oracle `#C74634`.

Para evitar problemas de marca, usa el logo oficial solo si tienes el asset corporativo aprobado para cliente.

## Exportar despues de crear

Cuando la app exista, ejecuta:

```powershell
.\apex\export_apex_app.ps1 -ApplicationId <APP_ID>
```

El export quedara en `apex\exports`.
