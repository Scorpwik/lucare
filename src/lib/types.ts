export type ThemePreference = "light" | "dark" | "system";

export type SkincarePeriod = "am" | "pm" | "custom";

export type LogType =
  | "skincare_step"
  | "medication"
  | "appointment"
  | "custom";

export type CalendarProvider = "google_calendar" | "notion_deberes";

export type LinkStatus = "disconnected" | "connected" | "error" | "syncing";

export type IntegrationProvider = CalendarProvider;

export type WidgetKey =
  | "saludo"
  | "ia_insight"
  | "bloqueador"
  | "rutina_am"
  | "pastillas"
  | "citas"
  | "agenda"
  | "tareas"
  | "gimnasio"
  | "cuerpo_resumen"
  | "sueno"
  | "habitos_racha"
  | "animo"
  | "cuidado_personal";

export type HealthSampleSource = "samsung_health" | "health_connect" | "import" | "manual";

export interface DailyActivity {
  id: string;
  user_id: string;
  activity_date: string;
  steps: number | null;
  source: HealthSampleSource;
  created_at: string;
  updated_at: string;
}

export interface HeartRateSample {
  id: string;
  user_id: string;
  recorded_at: string;
  bpm: number;
  source: HealthSampleSource;
  created_at: string;
}

export interface AiDailyInsight {
  id: string;
  user_id: string;
  insight_date: string;
  content: string;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  timezone: string;
  active_hours_start: string;
  active_hours_end: string;
  theme: ThemePreference;
  created_at: string;
  updated_at: string;
}

export interface DashboardWidget {
  id: string;
  user_id: string;
  widget_key: WidgetKey;
  visible: boolean;
  sort_order: number;
  /** 0 = ancho por defecto del catálogo; 1–3 columnas lógicas. */
  col_span: number;
  /** 1 = compacto; 2 = alto. */
  row_span: number;
  created_at: string;
  updated_at: string;
}

export interface UserSunscreenSettings {
  user_id: string;
  last_applied_at: string | null;
  reapply_interval_minutes: number;
  next_due_at: string | null;
  last_notified_due_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PushSubscription {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent: string | null;
  created_at: string;
}

export interface SkincareRoutine {
  id: string;
  user_id: string;
  name: string;
  period: SkincarePeriod;
  sort_order: number;
  reminder_enabled: boolean;
  reminder_start_time: string | null;
  reminder_end_time: string | null;
  reminder_interval_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface SkincareStep {
  id: string;
  user_id: string;
  routine_id: string;
  title: string;
  product_name: string | null;
  scheduled_time: string | null;
  sort_order: number;
  reminder_enabled: boolean;
  reminder_start_time: string | null;
  reminder_end_time: string | null;
  reminder_interval_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface Medication {
  id: string;
  user_id: string;
  name: string;
  dosage: string | null;
  notes: string | null;
  reminder_enabled: boolean;
  reminder_start_time: string | null;
  reminder_end_time: string | null;
  reminder_interval_minutes: number | null;
  reminder_times: string[] | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MedicalAppointment {
  id: string;
  user_id: string;
  title: string;
  provider: string | null;
  location: string | null;
  starts_at: string;
  ends_at: string | null;
  notes: string | null;
  reminder_enabled: boolean;
  reminder_minutes_before: number | null;
  created_at: string;
  updated_at: string;
}

export interface CareLog {
  id: string;
  user_id: string;
  log_type: LogType;
  reference_id: string | null;
  logged_at: string;
  notes: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  due_at: string | null;
  completed: boolean;
  module_source: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarLink {
  id: string;
  user_id: string;
  provider: CalendarProvider;
  status: LinkStatus;
  external_account_id: string | null;
  metadata: Record<string, unknown>;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExternalCalendarEvent {
  id: string;
  user_id: string;
  provider: string;
  external_id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  source_label: string;
  raw: Record<string, unknown>;
  synced_at: string;
}

export interface ExternalNotionTask {
  id: string;
  user_id: string;
  external_id: string;
  title: string;
  due_at: string | null;
  status: string | null;
  raw: Record<string, unknown>;
  synced_at: string;
}

/** Entrada unificada para widgets y /agenda */
export interface AgendaEntry {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  source_label: string;
  kind: "event" | "notion_task" | "appointment";
  /** Google Calendar all-day (or inferred from raw). */
  all_day?: boolean;
  /** Notion due date without a concrete time. */
  date_only?: boolean;
  raw?: Record<string, unknown>;
}

export interface ScheduledReminder {
  id: string;
  user_id: string;
  source_type: string;
  source_id: string;
  title: string;
  body: string | null;
  fire_at: string;
  sent_at: string | null;
  created_at: string;
}

export interface ReminderWindow {
  startTime: string;
  endTime: string;
  intervalMinutes: number;
  referenceDate?: Date;
  timezone?: string;
}

export interface WorkoutTemplate {
  id: string;
  user_id: string;
  name: string;
  weekday: number | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface WorkoutExercise {
  id: string;
  user_id: string;
  template_id: string;
  name: string;
  machine: string | null;
  default_rest_seconds: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface WorkoutSession {
  id: string;
  user_id: string;
  template_id: string | null;
  started_at: string;
  ended_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutSet {
  id: string;
  user_id: string;
  session_id: string;
  exercise_id: string;
  set_number: number;
  reps: number | null;
  weight_kg: number | null;
  rest_seconds: number | null;
  completed_at: string;
  created_at: string;
}

export interface BodyMetric {
  id: string;
  user_id: string;
  recorded_at: string;
  weight_kg: number | null;
  waist_cm: number | null;
  chest_cm: number | null;
  hips_cm: number | null;
  body_fat_pct: number | null;
  muscle_mass_kg: number | null;
  arm_cm: number | null;
  thigh_cm: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BodyGoal {
  id: string;
  user_id: string;
  target_weight_kg: number | null;
  target_waist_cm: number | null;
  target_body_fat_pct: number | null;
  reminder_time: string | null;
  reminder_enabled: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProgressPhoto {
  id: string;
  user_id: string;
  storage_path: string;
  caption: string | null;
  taken_at: string;
  created_at: string;
  /** Solo demo / vista previa local */
  preview_url?: string | null;
}

export interface SleepLog {
  id: string;
  user_id: string;
  sleep_date: string;
  bedtime: string | null;
  wake_time: string | null;
  hours_slept: number | null;
  quality_score: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  reminder_enabled: boolean;
  reminder_start_time: string | null;
  reminder_end_time: string | null;
  reminder_interval_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  habit_id: string;
  log_date: string;
  completed: boolean;
  created_at: string;
}

export interface MoodLog {
  id: string;
  user_id: string;
  log_date: string;
  mood: number;
  stress: number | null;
  note: string | null;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface PersonalCareRoutine {
  id: string;
  user_id: string;
  name: string;
  category: string;
  sort_order: number;
  reminder_enabled: boolean;
  reminder_start_time: string | null;
  reminder_end_time: string | null;
  reminder_interval_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface PersonalCareStep {
  id: string;
  user_id: string;
  routine_id: string;
  title: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
