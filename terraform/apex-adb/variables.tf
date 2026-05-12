variable "tenancy_ocid" {
  description = "OCI tenancy OCID."
  type        = string
}

variable "user_ocid" {
  description = "OCI user OCID used by Terraform."
  type        = string
}

variable "fingerprint" {
  description = "API key fingerprint."
  type        = string
}

variable "private_key_path" {
  description = "Path to OCI API private key."
  type        = string
}

variable "region" {
  description = "OCI region."
  type        = string
  default     = "us-ashburn-1"
}

variable "compartment_ocid" {
  description = "Target compartment OCID."
  type        = string
}

variable "db_name" {
  description = "Autonomous Database DB name. Use letters and numbers only, max 14 chars."
  type        = string
  default     = "OCIDHAPEX"
}

variable "display_name" {
  description = "Autonomous Database display name."
  type        = string
  default     = "OCI Discovery Hub APEX"
}

variable "admin_password" {
  description = "ADMIN password for Autonomous Database. Provide through TF_VAR_admin_password."
  type        = string
  sensitive   = true
}

variable "db_workload" {
  description = "Autonomous Database workload. OLTP creates an ATP database and includes APEX."
  type        = string
  default     = "OLTP"
}

variable "compute_model" {
  description = "Autonomous Database compute model."
  type        = string
  default     = "ECPU"
}

variable "compute_count" {
  description = "ECPU count for Autonomous Database."
  type        = number
  default     = 2
}

variable "data_storage_size_in_gb" {
  description = "Storage size in GB."
  type        = number
  default     = 20
}

variable "license_model" {
  description = "Autonomous Database license model."
  type        = string
  default     = "BRING_YOUR_OWN_LICENSE"
}

variable "is_free_tier" {
  description = "Set true only if Always Free Autonomous Database is available in the selected tenancy/region."
  type        = bool
  default     = false
}
