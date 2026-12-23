-- Impide cambiar la contraseña o el correo de la cuenta de prueba pública, y borrarla.
-- Ya está aplicado en el proyecto lucare.

create schema if not exists demo_guard;
revoke all on schema demo_guard from public, anon, authenticated;

create table if not exists demo_guard.cuentas_demo (
  correo text primary key,
  nota text
);
revoke all on table demo_guard.cuentas_demo from public, anon, authenticated;
insert into demo_guard.cuentas_demo (correo, nota) values ('demo@lucare.example', 'Cuenta pública de prueba') on conflict do nothing;

create or replace function demo_guard.proteger_cuenta_demo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if exists (select 1 from demo_guard.cuentas_demo where correo = lower(old.email)) then
      raise exception 'La cuenta de prueba no se puede borrar.';
    end if;
    return old;
  end if;
  if exists (select 1 from demo_guard.cuentas_demo where correo = lower(old.email)) then
    if new.encrypted_password is distinct from old.encrypted_password
       or new.email is distinct from old.email then
      raise exception 'La cuenta de prueba no permite cambiar la contraseña ni el correo.';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function demo_guard.proteger_cuenta_demo() from public, anon, authenticated;

drop trigger if exists proteger_cuenta_demo on auth.users;
create trigger proteger_cuenta_demo
  before update or delete on auth.users
  for each row execute function demo_guard.proteger_cuenta_demo();
