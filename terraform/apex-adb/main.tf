provider "oci" {
  tenancy_ocid     = var.tenancy_ocid
  user_ocid        = var.user_ocid
  fingerprint      = var.fingerprint
  private_key_path = var.private_key_path
  region           = var.region
}

resource "oci_database_autonomous_database" "oci_discovery_hub" {
  compartment_id          = var.compartment_ocid
  db_name                 = var.db_name
  display_name            = var.display_name
  admin_password          = var.admin_password
  db_workload             = var.db_workload
  compute_model           = var.compute_model
  compute_count           = var.compute_count
  data_storage_size_in_gb = var.data_storage_size_in_gb
  license_model           = var.license_model
  is_free_tier            = var.is_free_tier

  freeform_tags = {
    Project = "OCI Discovery Hub"
    Owner   = "Cesar Carrasco"
    Managed = "Terraform"
  }
}
