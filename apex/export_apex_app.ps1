param(
  [Parameter(Mandatory = $true)]
  [int] $ApplicationId,

  [Parameter(Mandatory = $true)]
  [string] $Wallet,

  [string] $ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"

$schemaPassword = $env:OCI_DH_SCHEMA_PASSWORD
if ([string]::IsNullOrWhiteSpace($schemaPassword)) {
  throw "Set OCI_DH_SCHEMA_PASSWORD before exporting the APEX application."
}

$exportDir = Join-Path $ProjectRoot "apex\exports"
New-Item -ItemType Directory -Force -Path $exportDir | Out-Null

$sql = @"
apex export -applicationid $ApplicationId -dir "$exportDir" -overwrite-files -split
exit
"@

$sql | & "C:\sqlcl\bin\sql.exe" -cloudconfig $Wallet "OCI_DH/$schemaPassword@ocidhapex_low"

Write-Host "APEX export completed in $exportDir"
