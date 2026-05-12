$ErrorActionPreference = "Stop"

Write-Host "OCI CLI"
& "C:\oci-bin\oci.exe" --version

Write-Host "`nTerraform"
& "C:\Users\Cesar Carrasco\AppData\Local\Microsoft\WinGet\Packages\Hashicorp.Terraform_Microsoft.Winget.Source_8wekyb3d8bbwe\terraform.exe" version

Write-Host "`nJava"
& "C:\Program Files\Zulu\zulu-17\bin\java.exe" -version

Write-Host "`nSQLcl"
& "C:\sqlcl\bin\sql.exe" -version

Write-Host "`nOCI config"
Get-Content "$HOME\.oci\config"

Write-Host "`nOCI public API key. Upload this public key in OCI Console > Identity > Users > API Keys:"
Get-Content "$HOME\.oci\oci_api_key_public.pem"
