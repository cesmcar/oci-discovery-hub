# OCI Discovery Hub

Aplicacion local y paquete APEX para capturar informacion de discovery OCI, sizing de servicios, aplicaciones, riesgos, supuestos y criterios de exito para pruebas POC/P2P.

## Componentes

- `web/`: interfaz web local para diligenciar informacion y generar archivos Excel.
- `server.mjs`: servidor Node.js que recibe los formularios y construye los workbooks.
- `build_oci_discovery_workbook.mjs`: generador Excel para discovery y sizing.
- `build_oci_success_criteria_workbook.mjs`: generador Excel para criterios de exito.
- `apex/`: scripts SQL, guias y export de la aplicacion Oracle APEX.
- `terraform/apex-adb/`: infraestructura base para Autonomous Database/APEX en OCI.
- `tools/`: utilidades de instalacion, validacion, automatizacion APEX y material tecnico.

## Ejecucion local

```powershell
npm install
npm start
```

Luego abrir `http://localhost:4173`.

## Seguridad

Este repositorio no debe incluir wallets, passwords, archivos `.tfstate`, `.tfvars`, planes de Terraform ni credenciales locales. Esos artefactos estan excluidos con `.gitignore`.

Para desplegar en otro ambiente, usar `terraform.tfvars.example` como base y crear los archivos sensibles localmente.
