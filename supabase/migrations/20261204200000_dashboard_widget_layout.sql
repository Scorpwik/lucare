-- Tamaño por instancia de widget (ancho 1–3, alto 1–2). 0 = usar valor por defecto del catálogo.
alter table public.dashboard_widgets
  add column if not exists col_span smallint not null default 0,
  add column if not exists row_span smallint not null default 1;

alter table public.dashboard_widgets
  drop constraint if exists dashboard_widgets_col_span_check;

alter table public.dashboard_widgets
  add constraint dashboard_widgets_col_span_check check (col_span >= 0 and col_span <= 3);

alter table public.dashboard_widgets
  drop constraint if exists dashboard_widgets_row_span_check;

alter table public.dashboard_widgets
  add constraint dashboard_widgets_row_span_check check (row_span >= 1 and row_span <= 2);