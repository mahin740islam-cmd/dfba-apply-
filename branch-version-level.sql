-- =====================================================
-- DFBA: Branch / Version / Level (HSC-SSC) / Batch year
-- Supabase -> SQL Editor -> New query -> pura file paste -> Run
-- Ekbar run korlei hobe. Abar run korleo kono somossa nai.
-- Ager student der data ager moto thakbe (notun field gulo khali).
-- =====================================================

alter table students
  add column if not exists branch text,
  add column if not exists version text,
  add column if not exists level text,
  add column if not exists batch_year int;

alter table student_applications
  add column if not exists branch text,
  add column if not exists version text,
  add column if not exists level text,
  add column if not exists batch_year int;

-- Shudhu ei value gulo allowed
alter table students drop constraint if exists students_branch_chk;
alter table students drop constraint if exists students_version_chk;
alter table students drop constraint if exists students_level_chk;
alter table students drop constraint if exists students_year_chk;
alter table students add constraint students_branch_chk check (branch in ('Bashabo','Siddheshwari'));
alter table students add constraint students_version_chk check (version in ('Bangla','English'));
alter table students add constraint students_level_chk check (level in ('HSC','SSC'));
alter table students add constraint students_year_chk check (batch_year between 2024 and 2040);

alter table student_applications drop constraint if exists apps_branch_chk;
alter table student_applications drop constraint if exists apps_version_chk;
alter table student_applications drop constraint if exists apps_level_chk;
alter table student_applications drop constraint if exists apps_year_chk;
alter table student_applications add constraint apps_branch_chk check (branch in ('Bashabo','Siddheshwari'));
alter table student_applications add constraint apps_version_chk check (version in ('Bangla','English'));
alter table student_applications add constraint apps_level_chk check (level in ('HSC','SSC'));
alter table student_applications add constraint apps_year_chk check (batch_year between 2024 and 2040);

-- Approve korle notun field gulo-o student e copy hobe
create or replace function approve_application(app_id bigint, p_batch_id bigint)
returns text language plpgsql security definer set search_path = public as $$
declare
  a student_applications;
  s students;
begin
  if auth.uid() is null then raise exception 'not allowed'; end if;

  select * into a from student_applications where id = app_id and status = 'pending' for update;
  if not found then raise exception 'Application not found or already handled'; end if;

  insert into students (batch_id, name, college, phone, guardian_phone, address, photo_path, branch, version, level, batch_year)
  values (p_batch_id, a.name, a.college, a.phone, a.guardian_phone, a.address, a.photo_path, a.branch, a.version, a.level, a.batch_year)
  returning * into s;

  update student_applications set status = 'approved', student_id = s.id where id = app_id;
  return s.id_code;
end $$;

revoke all on function approve_application(bigint, bigint) from public, anon;
grant execute on function approve_application(bigint, bigint) to authenticated;
