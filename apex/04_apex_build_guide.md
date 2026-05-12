# OCI Discovery Hub en Oracle APEX

Esta carpeta contiene una primera base para desplegar en APEX la herramienta que hoy corre localmente.

## Orden de instalacion

1. Entra a SQL Workshop > SQL Scripts.
2. Ejecuta `01_schema.sql`.
3. Ejecuta `02_seed_catalogs.sql`.
4. Ejecuta `03_export_package.sql`.
5. Ejecuta `04_apex_support_views.sql`.
6. Crea una aplicacion APEX nueva usando las tablas existentes.

## Paginas recomendadas

### 1. Inicio

Tipo: Dashboard / Cards.

Regiones sugeridas:
- Clientes activos: `select count(*) from oci_dh_clients`
- Proyectos activos: `select count(*) from oci_dh_projects`
- Criterios pendientes: conteo sobre `oci_dh_success_criteria`
- Riesgos abiertos: conteo sobre `oci_dh_risks`

### 2. Clientes

Tipo: Interactive Report + Form.

Tabla:
- `OCI_DH_CLIENTS`

Campos principales:
- `CLIENT_NAME`
- `INDUSTRY`
- `COUNTRY_REGION`
- `EXECUTIVE_CONTACT`
- `TECHNICAL_CONTACT`
- `OCI_REGION`
- `BUSINESS_OBJECTIVE`
- `RESTRICTIONS`

### 3. Proyectos

Tipo: Interactive Report + Form.

Tabla:
- `OCI_DH_PROJECTS`

Relaciones:
- `CLIENT_ID` como Select List basado en `OCI_DH_CLIENTS`.

### 4. Aplicaciones

Tipo: Interactive Grid.

Tabla:
- `OCI_DH_APPLICATIONS`

Filtro recomendado:
- `PROJECT_ID = :PXX_PROJECT_ID`

Listas de valores:
- `ENVIRONMENT_NAME`: catalogo `ENVIRONMENT`
- `CRITICALITY`: catalogo `CRITICALITY`

### 5. Servicios y Sizing

Tipo: Interactive Grid.

Tabla:
- `OCI_DH_SERVICES`

Listas de valores:
- `OCI_CATEGORY`: catalogo `OCI_CATEGORY`
- `TARGET_OCI_SERVICE`: catalogo `OCI_SERVICE`
- `HA_REQUIRED`: catalogo `YES_NO`
- `DR_REQUIRED`: catalogo `YES_NO`

### 6. Criterios de Exito

Tipo: Interactive Grid.

Tabla:
- `OCI_DH_SUCCESS_CRITERIA`

Listas de valores:
- `PRIORITY`: catalogo `PRIORITY`
- `EVIDENCE_TYPE`: catalogo `EVIDENCE`
- `VALIDATION_OWNER`: catalogo `OWNER`
- `RESULT_STATUS`: catalogo `RESULT`

### 7. Casos de Prueba

Tipo: Interactive Grid.

Tabla:
- `OCI_DH_TEST_CASES`

Listas de valores:
- `CRITERION_ID`: criterios del mismo proyecto
- `EVIDENCE_TYPE`: catalogo `EVIDENCE`
- `EXECUTION_STATUS`: catalogo `STATUS`

### 8. Riesgos y Supuestos

Tipo: Interactive Grid.

Tabla:
- `OCI_DH_RISKS`

## Listas de valores compartidas

Usa esta consulta como base para LOVs:

```sql
select display_value d, return_value r
from oci_dh_catalogs
where catalog_type = :CATALOG_TYPE
  and is_active = 'Y'
order by sort_order, display_value
```

En APEX suele ser mas practico crear una LOV separada por tipo:

```sql
select display_value d, return_value r
from oci_dh_catalogs
where catalog_type = 'OCI_SERVICE'
  and is_active = 'Y'
order by sort_order, display_value
```

## Botones de exportacion XLSX

En la pagina de detalle de proyecto, crea botones:

- Exportar aplicaciones
- Exportar servicios/sizing
- Exportar criterios
- Exportar casos/evidencias

Cada boton puede ejecutar un proceso PL/SQL "Ajax Callback" o "Process" con una llamada como:

```plsql
oci_dh_export_pkg.download_applications_xlsx(:PXX_PROJECT_ID);
```

Repite para:

```plsql
oci_dh_export_pkg.download_services_xlsx(:PXX_PROJECT_ID);
oci_dh_export_pkg.download_success_criteria_xlsx(:PXX_PROJECT_ID);
oci_dh_export_pkg.download_test_cases_xlsx(:PXX_PROJECT_ID);
```

## Multi-cliente

La separacion se maneja por:

- `CLIENT_ID` en `OCI_DH_PROJECTS`
- `PROJECT_ID` en aplicaciones, servicios, criterios, casos y riesgos

Para una version con login de clientes externos:

1. Crear usuarios/grupos en el esquema de autenticacion elegido.
2. Agregar una tabla de permisos, por ejemplo `OCI_DH_PROJECT_USERS`.
3. Filtrar reportes por proyectos permitidos para `:APP_USER`.
4. Crear Authorization Schemes para administradores, CSEs y clientes.

## Sobre Excel multi-hoja

Esta primera version usa `APEX_DATA_EXPORT` para generar XLSX desde consultas individuales. Para generar un unico workbook con varias hojas desde APEX, hay dos caminos:

- Usar una libreria/servicio de documentos como AOP.
- Construir un paquete PL/SQL mas avanzado que ensamble el XLSX como ZIP/OpenXML.

Para MVP en APEX, lo mas practico es usar Interactive Grids + exportacion XLSX por seccion.
