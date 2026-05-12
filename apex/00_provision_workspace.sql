set define on
set serveroutput on

define app_schema = "OCI_DH"
define workspace_name = "OCI_DISCOVERY_HUB"
define apex_admin_user = "CESAR"
define schema_password = "&1"
define apex_admin_password = "&2"

prompt Provisioning schema &&app_schema and APEX workspace &&workspace_name

begin
  execute immediate 'drop user &&app_schema cascade';
exception
  when others then
    if sqlcode != -1918 then
      raise;
    end if;
end;
/

begin
  apex_instance_admin.remove_workspace('&&workspace_name');
exception
  when others then
    null;
end;
/

begin
  execute immediate 'create user &&app_schema identified by "&&schema_password" default tablespace DATA quota unlimited on DATA';

  for c1 in (
    select privilege
    from sys.dba_sys_privs
    where grantee = 'APEX_GRANTS_FOR_NEW_USERS_ROLE'
  ) loop
    execute immediate 'grant ' || c1.privilege || ' to &&app_schema';
  end loop;

  apex_instance_admin.add_workspace(
    p_workspace          => '&&workspace_name',
    p_primary_schema     => '&&app_schema',
    p_additional_schemas => ''
  );

  apex_util.set_workspace(
    p_workspace => '&&workspace_name'
  );

  apex_util.create_user(
    p_user_name                    => '&&apex_admin_user',
    p_web_password                 => '&&apex_admin_password',
    p_developer_privs              => 'ADMIN:CREATE:DATA_LOADER:EDIT:HELP:MONITOR:SQL',
    p_email_address                => 'cesar.carrasco@oracle.com',
    p_default_schema               => '&&app_schema',
    p_change_password_on_first_use => 'N'
  );
end;
/

prompt Workspace provisioning complete.
