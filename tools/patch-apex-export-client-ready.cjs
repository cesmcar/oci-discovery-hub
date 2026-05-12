const fs = require("fs");
const path = require("path");

const root = process.cwd();
const exportDir = path.join(root, "apex", "exports", "f109");
const pagesDir = path.join(exportDir, "application", "pages");
const lovDir = path.join(exportDir, "application", "shared_components", "user_interface", "lovs");
const installPath = path.join(exportDir, "install.sql");

const catalogLovs = [
  "OCI_REGION",
  "PROJECT_TYPE",
  "ENVIRONMENT",
  "CRITICALITY",
  "YES_NO",
  "OCI_CATEGORY",
  "OCI_SERVICE",
  "PRIORITY",
  "RESULT",
  "OWNER",
  "EVIDENCE",
  "STATUS",
  "SUCCESS_CATEGORY",
  "RISK_TYPE",
  "RISK_LEVEL",
];

const itemLovs = {
  P13_OCI_REGION: "CATALOG.OCI_REGION",
  P15_PROJECT_TYPE: "CATALOG.PROJECT_TYPE",
  P15_STATUS: "CATALOG.STATUS",
  P19_ENVIRONMENT_NAME: "CATALOG.ENVIRONMENT",
  P19_CRITICALITY: "CATALOG.CRITICALITY",
  P21_OCI_CATEGORY: "CATALOG.OCI_CATEGORY",
  P21_TARGET_OCI_SERVICE: "CATALOG.OCI_SERVICE",
  P21_HA_REQUIRED: "CATALOG.YES_NO",
  P21_DR_REQUIRED: "CATALOG.YES_NO",
  P23_CATEGORY: "CATALOG.SUCCESS_CATEGORY",
  P23_EVIDENCE_TYPE: "CATALOG.EVIDENCE",
  P23_PRIORITY: "CATALOG.PRIORITY",
  P23_VALIDATION_OWNER: "CATALOG.OWNER",
  P23_RESULT_STATUS: "CATALOG.RESULT",
  P25_EVIDENCE_TYPE: "CATALOG.EVIDENCE",
  P25_EXECUTION_STATUS: "CATALOG.STATUS",
  P27_RISK_TYPE: "CATALOG.RISK_TYPE",
  P27_RISK_LEVEL: "CATALOG.RISK_LEVEL",
  P27_STATUS: "CATALOG.STATUS",
};

const labelMap = {
  CLIENT_ID: "ID Cliente",
  CLIENT_NAME: "Cliente",
  INDUSTRY: "Industria",
  COUNTRY_REGION: "Pais / Region",
  EXECUTIVE_CONTACT: "Contacto ejecutivo",
  TECHNICAL_CONTACT: "Contacto tecnico",
  OCI_REGION: "Region OCI objetivo",
  BUSINESS_OBJECTIVE: "Objetivo de negocio",
  RESTRICTIONS: "Restricciones / consideraciones",
  PROJECT_ID: "Proyecto",
  PROJECT_NAME: "Proyecto",
  PROJECT_TYPE: "Tipo de proyecto",
  STATUS: "Estado",
  TARGET_DATE: "Fecha objetivo",
  APPLICATION_ID: "ID Aplicacion",
  APP_NAME: "Aplicacion",
  BUSINESS_UNIT: "Unidad de negocio",
  ENVIRONMENT_NAME: "Ambiente",
  CRITICALITY: "Criticidad",
  TECHNICAL_OWNER: "Responsable tecnico",
  RTO: "RTO",
  RPO: "RPO",
  DEPENDENCIES: "Dependencias",
  SERVICE_ID: "ID Servicio",
  CURRENT_SERVICE: "Servicio actual",
  OCI_CATEGORY: "Categoria OCI",
  TARGET_OCI_SERVICE: "Servicio OCI destino",
  CPU_COUNT: "CPU / OCPU",
  MEMORY_GB: "Memoria GB",
  STORAGE_GB: "Almacenamiento GB",
  HA_REQUIRED: "Requiere HA",
  DR_REQUIRED: "Requiere DR",
  CRITERION_ID: "Criterio",
  CRITERION_TEXT: "Criterio de exito",
  CATEGORY: "Categoria",
  METRIC_NAME: "Metrica",
  TARGET_VALUE: "Valor objetivo",
  EVIDENCE_TYPE: "Tipo de evidencia",
  PRIORITY: "Prioridad",
  VALIDATION_OWNER: "Responsable validacion",
  RESULT_STATUS: "Resultado",
  TEST_CASE_ID: "Caso de prueba",
  TEST_CASE_NAME: "Caso de prueba",
  TEST_STEPS: "Pasos de prueba",
  EXPECTED_RESULT: "Resultado esperado",
  EXECUTION_STATUS: "Estado de ejecucion",
  RISK_ID: "ID Riesgo",
  RISK_TYPE: "Tipo de riesgo",
  DESCRIPTION: "Descripcion",
  RISK_LEVEL: "Nivel de riesgo",
  MITIGATION: "Mitigacion",
  OWNER_NAME: "Responsable",
  DUE_DATE: "Fecha compromiso",
  NOTES: "Notas",
  CREATED_BY: "Creado por",
  CREATED_AT: "Creado",
  UPDATED_AT: "Actualizado",
  APPLICATION_COUNT: "Aplicaciones",
  SERVICE_COUNT: "Servicios",
  SUCCESS_CRITERIA_COUNT: "Criterios",
  TEST_CASE_COUNT: "Casos de prueba",
  RISK_COUNT: "Riesgos",
};

const technicalColumns = new Set(["CREATED_BY", "CREATED_AT", "UPDATED_AT"]);
const longTextColumns = new Set([
  "BUSINESS_OBJECTIVE",
  "RESTRICTIONS",
  "DEPENDENCIES",
  "NOTES",
  "CRITERION_TEXT",
  "TEST_STEPS",
  "EXPECTED_RESULT",
  "DESCRIPTION",
  "MITIGATION",
]);

function sqlString(value) {
  return value.replace(/'/g, "''");
}

function writeCatalogLovs() {
  fs.mkdirSync(lovDir, { recursive: true });
  for (const [index, catalog] of catalogLovs.entries()) {
    const name = `CATALOG.${catalog}`;
    const file = path.join(lovDir, `catalog_${catalog.toLowerCase()}.sql`);
    const id = (9900000000000000n + BigInt(index + 1)).toString();
    const query = [
      "select display_value d, return_value r",
      "from oci_dh_catalogs",
      `where catalog_type = '${sqlString(catalog)}'`,
      "  and is_active = 'Y'",
      "order by sort_order, display_value",
    ].join("\n");
    fs.writeFileSync(file, `prompt --application/shared_components/user_interface/lovs/catalog_${catalog.toLowerCase()}
begin
--   Manifest
--     ${name}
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
 p_id=>wwv_flow_imp.id(${id})
,p_lov_name=>'${name}'
,p_lov_query=>q'~${query}~'
,p_source_type=>'SQL'
,p_location=>'LOCAL'
,p_return_column_name=>'R'
,p_display_column_name=>'D'
,p_default_sort_column_name=>'D'
,p_default_sort_direction=>'ASC'
);
wwv_flow_imp.component_end;
end;
/
`, "utf8");
  }
}

function patchInstall() {
  let install = fs.readFileSync(installPath, "utf8");
  const marker = "@@application/shared_components/user_interface/lovs/oci_dh_success_criteria_criterion_text.sql";
  const lines = catalogLovs.map((catalog) => `@@application/shared_components/user_interface/lovs/catalog_${catalog.toLowerCase()}.sql`).join("\n");
  if (!install.includes("catalog_oci_region.sql")) {
    install = install.replace(marker, `${marker}\n${lines}`);
    fs.writeFileSync(installPath, install, "utf8");
  }
}

function replaceOrInsert(block, key, value, afterKey) {
  const line = `,${key}=>${value}`;
  const pattern = new RegExp(`,${key}=>[^\\r\\n]+`);
  if (pattern.test(block)) return block.replace(pattern, line);
  const afterPattern = new RegExp(`,${afterKey}=>[^\\r\\n]+`);
  if (afterPattern.test(block)) return block.replace(afterPattern, (match) => `${match}\n${line}`);
  return block.replace(/\n\);/, `\n${line}\n);`);
}

function patchPageItems(sql) {
  return sql.replace(/wwv_flow_imp_page\.create_page_item\([\s\S]*?\n\);/g, (block) => {
    const itemMatch = block.match(/,p_name=>'([^']+)'/);
    if (!itemMatch) return block;
    const itemName = itemMatch[1];
    const col = itemName.replace(/^P\d+_/, "");

    if (labelMap[col]) {
      block = replaceOrInsert(block, "p_prompt", `'${sqlString(labelMap[col])}'`, "p_item_plug_id");
    }

    if (technicalColumns.has(col)) {
      block = block.replace(/\n,p_is_required=>true/g, "");
      block = replaceOrInsert(block, "p_display_as", "'NATIVE_HIDDEN'", "p_source_type");
    }

    if (longTextColumns.has(col) && !technicalColumns.has(col)) {
      block = replaceOrInsert(block, "p_display_as", "'NATIVE_TEXTAREA'", "p_source_type");
      block = replaceOrInsert(block, "p_cHeight", "4", "p_cMaxlength");
    }

    if (itemLovs[itemName]) {
      block = replaceOrInsert(block, "p_display_as", "'NATIVE_SELECT_LIST'", "p_source_type");
      block = replaceOrInsert(block, "p_named_lov", `'${itemLovs[itemName]}'`, "p_display_as");
      block = replaceOrInsert(block, "p_lov_display_null", "'YES'", "p_named_lov");
    }

    return block;
  });
}

function patchReportColumns(sql) {
  return sql.replace(/wwv_flow_imp_page\.create_worksheet_column\([\s\S]*?\n\);/g, (block) => {
    const colMatch = block.match(/,p_db_column_name=>'([^']+)'/);
    if (!colMatch) return block;
    const col = colMatch[1];
    if (labelMap[col]) {
      block = replaceOrInsert(block, "p_column_label", `'${sqlString(labelMap[col])}'`, "p_column_identifier");
    }
    if (technicalColumns.has(col) || /_ID$/.test(col)) {
      block = replaceOrInsert(block, "p_display_text_as", "'HIDDEN_ESCAPE_SC'", "p_column_type");
    }
    return block;
  });
}

function patchPages() {
  for (const file of fs.readdirSync(pagesDir).filter((name) => /^page_\d+\.sql$/.test(name))) {
    const fullPath = path.join(pagesDir, file);
    let sql = fs.readFileSync(fullPath, "utf8");
    sql = patchPageItems(sql);
    sql = patchReportColumns(sql);
    fs.writeFileSync(fullPath, sql, "utf8");
  }
}

writeCatalogLovs();
patchInstall();
patchPages();

console.log("Patched APEX export for client-ready labels, hidden technical fields, and catalog LOVs.");
