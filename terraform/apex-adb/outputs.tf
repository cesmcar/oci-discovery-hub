output "autonomous_database_id" {
  value = oci_database_autonomous_database.oci_discovery_hub.id
}

output "autonomous_database_name" {
  value = oci_database_autonomous_database.oci_discovery_hub.db_name
}

output "apex_url" {
  value = try(oci_database_autonomous_database.oci_discovery_hub.connection_urls[0].apex_url, null)
}

output "database_actions_url" {
  value = try(oci_database_autonomous_database.oci_discovery_hub.connection_urls[0].database_transforms_url, null)
}

output "service_console_url" {
  value = oci_database_autonomous_database.oci_discovery_hub.service_console_url
}

output "connection_urls" {
  value = oci_database_autonomous_database.oci_discovery_hub.connection_urls
}

output "connection_strings" {
  value     = oci_database_autonomous_database.oci_discovery_hub.connection_strings
  sensitive = true
}
