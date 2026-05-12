$ErrorActionPreference = "Stop"

$terraform = "C:\Users\Cesar Carrasco\AppData\Local\Microsoft\WinGet\Packages\Hashicorp.Terraform_Microsoft.Winget.Source_8wekyb3d8bbwe\terraform.exe"
$securePassword = Read-Host "ADMIN password for Autonomous Database" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:TF_VAR_admin_password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  & $terraform init
  & $terraform plan -out tfplan
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  Remove-Item Env:\TF_VAR_admin_password -ErrorAction SilentlyContinue
}
