# OCI Discovery Hub APEX Infrastructure

This Terraform project creates an Autonomous Database intended to host the OCI Discovery Hub APEX application.

## Target

- Compartment: `CesarCarrasco`
- Region default: `us-ashburn-1`
- Workload default: `OLTP` / ATP with APEX available
- License model: `BRING_YOUR_OWN_LICENSE`
- Always Free: disabled because the tenancy already hit the `adb-free-count` quota
- Shape baseline: `2 ECPU`, `20 GB`

## Usage

Copy `terraform.tfvars.example` to `terraform.tfvars` and fill the tenancy/user values if needed. The local OCI config currently has these values already.

Preferred local workflow:

```powershell
.\plan.ps1
.\apply.ps1
```

`plan.ps1` prompts for the ADMIN password without storing it in `terraform.tfvars`.

Alternative manual workflow:

Set the ADMIN password as an environment variable:

```powershell
$env:TF_VAR_admin_password = "Use-A-Strong-Password-Here"
```

Then run:

```powershell
terraform init
terraform plan
terraform apply
```

To remove the database later:

```powershell
.\destroy.ps1
```

After apply, Terraform outputs the APEX URL and Database Actions URL.

## Next Step After Database Creation

Use SQLcl against the new Autonomous Database to run:

```text
apex/01_schema.sql
apex/02_seed_catalogs.sql
apex/03_export_package.sql
```

Then create the APEX application pages following:

```text
apex/04_apex_build_guide.md
```
