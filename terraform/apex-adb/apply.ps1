$ErrorActionPreference = "Stop"

$terraform = "C:\Users\Cesar Carrasco\AppData\Local\Microsoft\WinGet\Packages\Hashicorp.Terraform_Microsoft.Winget.Source_8wekyb3d8bbwe\terraform.exe"

if (-not (Test-Path ".\tfplan")) {
  throw "No tfplan found. Run .\plan.ps1 first."
}

& $terraform apply tfplan
