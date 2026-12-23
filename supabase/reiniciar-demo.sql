-- Reinicia los datos de ejemplo de la cuenta de prueba de LuCare (demo@lucare.example).
-- Solo borra y vuelve a crear filas de esa cuenta. No toca otras cuentas.
-- Ejecutar en el SQL Editor de Supabase del proyecto lucare.

do $$
declare
  u uuid := (select id from auth.users where email='demo@lucare.example');
  hoy date := (now() at time zone 'America/Guayaquil')::date;
  t_ids uuid[] := '{}';
  tid uuid; sid uuid; eid uuid;
  h_ids uuid[] := '{}'; hid uuid;
  am uuid := gen_random_uuid(); pm uuid := gen_random_uuid(); pc uuid := gen_random_uuid();
  d int; i int; wd int;
  nombres text[] := array['Torso A','Pierna A','Hombros y brazos','Torso B','Pierna B'];
  ejs text[];
begin
  if u is null then raise exception 'no demo'; end if;
  delete from workout_sets where user_id=u; delete from workout_sessions where user_id=u;
  delete from workout_exercises where user_id=u; delete from workout_templates where user_id=u;
  delete from habit_logs where user_id=u; delete from habits where user_id=u;
  delete from sleep_logs where user_id=u; delete from mood_logs where user_id=u; delete from journal_entries where user_id=u;
  delete from medications where user_id=u; delete from medical_appointments where user_id=u; delete from care_logs where user_id=u;
  delete from tasks where user_id=u; delete from skincare_steps where user_id=u; delete from skincare_routines where user_id=u;
  delete from personal_care_steps where user_id=u; delete from personal_care_routines where user_id=u;
  delete from body_metrics where user_id=u; delete from daily_activities where user_id=u;

  update profiles set display_name='Usuario demo', timezone='America/Guayaquil' where id=u;

  for wd in 1..5 loop
    ejs := case wd
      when 1 then array['Press de banca con barra','Remo con pecho apoyado','Press inclinado con mancuernas','Jalón al pecho agarre neutro','Elevaciones laterales con mancuerna','Curl inclinado con mancuernas']
      when 2 then array['Sentadilla trasera con barra','Peso muerto rumano','Prensa de piernas','Curl femoral sentado','Elevación de talones de pie']
      when 3 then array['Press de hombro sentado con mancuernas','Elevación lateral en polea a una mano','Pájaros en máquina (reverse pec deck)','Curl con barra EZ','Press francés con barra EZ','Curl martillo']
      when 4 then array['Dominadas','Press inclinado con barra','Remo con mancuerna a una mano','Fondos en paralelas','Aperturas en polea o pec deck']
      else array['Sentadilla hack','Curl femoral tumbado','Hip thrust con barra','Sentadilla búlgara con mancuernas','Elevación de talones sentado'] end;
    tid := gen_random_uuid();
    t_ids := t_ids || tid;
    insert into workout_templates (id,user_id,name,weekday,notes,sort_order) values (tid,u,nombres[wd],wd,'Hipertrofia 5 días · LuCare',wd-1);
    for i in 1..array_length(ejs,1) loop
      insert into workout_exercises (user_id,template_id,name,default_rest_seconds,sort_order) values (u,tid,ejs[i],120,i-1);
    end loop;
  end loop;

  for d in 1..21 loop
    wd := extract(isodow from hoy - d);
    if wd between 1 and 5 then
      tid := t_ids[wd];
      sid := gen_random_uuid();
      insert into workout_sessions (id,user_id,template_id,started_at,ended_at,notes)
      values (sid,u,tid, ((hoy-d)::timestamp + time '18:00') at time zone 'America/Guayaquil', ((hoy-d)::timestamp + time '19:35') at time zone 'America/Guayaquil', nombres[wd]);
      for eid, i in select id, sort_order from workout_exercises where template_id=tid order by sort_order loop
        insert into workout_sets (user_id,session_id,exercise_id,set_number,reps,weight_kg,rest_seconds,completed_at)
        select u, sid, eid, s, 10 - (s-1), round((12 + i*6 + (21-d)*0.25)::numeric, 1), 120,
          ((hoy-d)::timestamp + time '18:00' + (i*15 + s*3) * interval '1 minute') at time zone 'America/Guayaquil'
        from generate_series(1,3) s;
      end loop;
    end if;
  end loop;

  for d in 0..13 loop
    insert into sleep_logs (user_id,sleep_date,bedtime,wake_time,hours_slept,quality_score,notes)
    values (u, hoy-d,
      (time '22:30' + ((d*7) % 5) * interval '10 minutes')::time,
      (time '06:15' + ((d*3) % 4) * interval '10 minutes')::time,
      round((6.8 + ((d*5) % 7) * 0.2)::numeric, 2),
      68 + ((d*9) % 25), null);
  end loop;

  insert into habits (user_id,title,icon,sort_order,is_active) values (u,'Agua 2 L','💧',0,true) returning id into hid; h_ids := h_ids || hid;
  insert into habits (user_id,title,icon,sort_order,is_active) values (u,'Lectura 15 min','📖',1,true) returning id into hid; h_ids := h_ids || hid;
  insert into habits (user_id,title,icon,sort_order,is_active) values (u,'Caminar 8 000 pasos','🚶',2,true) returning id into hid; h_ids := h_ids || hid;
  insert into habits (user_id,title,icon,sort_order,is_active) values (u,'Meditar 10 min','🧘',3,true) returning id into hid; h_ids := h_ids || hid;
  for d in 0..13 loop
    for i in 1..4 loop
      if not (d = 0 and i in (2,4)) and ((d + i) % 6 <> 0) then
        insert into habit_logs (user_id,habit_id,log_date,completed) values (u, h_ids[i], hoy-d, true);
      end if;
    end loop;
  end loop;

  for d in 0..13 loop
    insert into mood_logs (user_id,log_date,mood,stress,note)
    values (u, hoy-d, 3 + (d % 3), 1 + ((d*2) % 3), (array['Buen día de clases','Entrené temprano y me sentí con energía','Día tranquilo, avancé con un proyecto','Algo cansado por dormir poco'])[1 + d % 4]);
  end loop;
  insert into journal_entries (user_id,body,created_at) values
    (u,'Hoy me enfoqué en rutinas y descanso. Mañana gimnasio temprano.', now() - interval '1 day'),
    (u,'Terminé la semana de piernas. Dormí mejor que la semana pasada.', now() - interval '3 days'),
    (u,'Probé respiración 4-4-4 antes de dormir y me ayudó a relajarme.', now() - interval '6 days');

  insert into medications (user_id,name,dosage,notes,reminder_enabled,reminder_start_time,reminder_end_time,reminder_interval_minutes,reminder_times,is_active) values
    (u,'Omeprazol','20 mg','Antes del desayuno',false,'07:00','08:00',30,array['07:30']::time[],true),
    (u,'Vitamina D','1000 UI',null,false,'12:00','14:00',60,array['13:00']::time[],true),
    (u,'Magnesio','250 mg','Por la noche',false,'21:00','22:00',30,array['21:30']::time[],true);
  insert into medical_appointments (user_id,title,provider,location,starts_at,ends_at,notes,reminder_enabled,reminder_minutes_before) values
    (u,'Dermatología — control','Dra. Mendoza','Consultorio demo', ((hoy+3)::timestamp + time '10:00') at time zone 'America/Guayaquil', ((hoy+3)::timestamp + time '11:00') at time zone 'America/Guayaquil','Llevar historial',false,60),
    (u,'Control odontológico','Dr. Salas','Clínica demo', ((hoy+10)::timestamp + time '16:00') at time zone 'America/Guayaquil', ((hoy+10)::timestamp + time '17:00') at time zone 'America/Guayaquil',null,false,60);

  insert into tasks (user_id,title,due_at,completed,module_source) values
    (u,'Renovar receta de Omeprazol', ((hoy+2)::timestamp + time '12:00') at time zone 'America/Guayaquil', false, 'medications'),
    (u,'Comprar repuesto de bloqueador SPF', null, false, 'skincare'),
    (u,'Preparar mochila del gimnasio', ((hoy)::timestamp + time '17:00') at time zone 'America/Guayaquil', true, null);

  insert into skincare_routines (id,user_id,name,period,sort_order) values (am,u,'Rutina mañana','am',0),(pm,u,'Rutina noche','pm',1);
  insert into skincare_steps (user_id,routine_id,title,product_name,scheduled_time,sort_order) values
    (u,am,'Limpiador','Gel limpiador suave','07:30',0),(u,am,'Hidratante','Crema hidratante','07:35',1),(u,am,'Bloqueador','SPF 50','07:40',2),
    (u,pm,'Limpiador','Gel limpiador suave','21:30',0),(u,pm,'Sérum','Niacinamida','21:35',1),(u,pm,'Hidratante','Crema de noche','21:40',2);
  insert into personal_care_routines (id,user_id,name,category,sort_order) values (pc,u,'Aseo nocturno','higiene',0);
  insert into personal_care_steps (user_id,routine_id,title,sort_order) values (u,pc,'Cepillado + hilo dental',0),(u,pc,'Hidratación de manos',1);

  for d in 0..5 loop
    insert into body_metrics (user_id,recorded_at,weight_kg,waist_cm,body_fat_pct,muscle_mass_kg) values (u, hoy - d*7, 72.5 - d*0.2, 80 - d*0.2, 17.5 - d*0.1, 33 + d*0.1);
  end loop;
  for d in 0..13 loop
    insert into daily_activities (user_id,activity_date,steps,source) values (u, hoy-d, 6500 + ((d*1237) % 5000), 'manual');
  end loop;
end $$;
select 'sessions' t, count(*) from workout_sessions where user_id=(select id from auth.users where email='demo@lucare.example')
union all select 'sets', count(*) from workout_sets where user_id=(select id from auth.users where email='demo@lucare.example')
union all select 'sleep', count(*) from sleep_logs where user_id=(select id from auth.users where email='demo@lucare.example')
union all select 'habitlogs', count(*) from habit_logs where user_id=(select id from auth.users where email='demo@lucare.example')
union all select 'mood', count(*) from mood_logs where user_id=(select id from auth.users where email='demo@lucare.example');
