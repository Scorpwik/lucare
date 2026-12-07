/**
 * Rutina de hipertrofia de 5 días (lunes a viernes, 90–120 min con calentamiento).
 *
 * Base científica resumida:
 * - Volumen: más series semanales = más hipertrofia, con rendimientos decrecientes
 *   (Schoenfeld et al. 2017; Pelland et al. 2024/2025, conteo "fraccional":
 *   serie directa = 1, serie indirecta = 0,5). Objetivo: ~10–20 series/músculo/semana.
 * - Frecuencia: entrenar cada músculo ≥2 veces por semana reparte mejor el volumen
 *   (Schoenfeld et al. 2016).
 * - Esfuerzo: cerca del fallo (0–3 repeticiones en reserva, RIR) maximiza el estímulo
 *   (Robinson et al. 2024; Refalo et al. 2023).
 * - Rango de repeticiones: de 5 a 30 reps se gana músculo si hay esfuerzo suficiente
 *   (Schoenfeld et al. 2017, cargas altas vs bajas).
 * - Descansos ≥2 min en ejercicios compuestos (Schoenfeld et al. 2016).
 * - Entrenar en posiciones de estiramiento (curl inclinado, extensión sobre la cabeza,
 *   curl femoral sentado) favorece el crecimiento (Maeo et al. 2021, 2023).
 * - Descarga planificada cada 5–7 semanas para disipar fatiga (Bell et al. 2023).
 */

export type Muscle =
  | "pecho"
  | "dorsal"
  | "espalda_alta"
  | "hombro_frontal"
  | "hombro_lateral"
  | "hombro_posterior"
  | "biceps"
  | "triceps"
  | "antebrazo"
  | "trapecio"
  | "cuadriceps"
  | "isquios"
  | "gluteos"
  | "aductores"
  | "pantorrillas"
  | "abdomen"
  | "lumbar"
  | "cuello";

export const MUSCLE_LABEL: Record<Muscle, string> = {
  pecho: "Pecho",
  dorsal: "Dorsal",
  espalda_alta: "Espalda alta",
  hombro_frontal: "Hombro frontal",
  hombro_lateral: "Hombro lateral",
  hombro_posterior: "Hombro posterior",
  biceps: "Bíceps",
  triceps: "Tríceps",
  antebrazo: "Antebrazo",
  trapecio: "Trapecio",
  cuadriceps: "Cuádriceps",
  isquios: "Isquiotibiales",
  gluteos: "Glúteos",
  aductores: "Aductores",
  pantorrillas: "Pantorrillas",
  abdomen: "Abdomen",
  lumbar: "Lumbar",
  cuello: "Cuello",
};

/** Rango semanal objetivo (series fraccionales) por músculo. */
export const MUSCLE_TARGET: Record<Muscle, [number, number]> = {
  pecho: [10, 20],
  dorsal: [10, 20],
  espalda_alta: [10, 20],
  hombro_frontal: [4, 12],
  hombro_lateral: [10, 20],
  hombro_posterior: [8, 16],
  biceps: [10, 20],
  triceps: [10, 20],
  antebrazo: [4, 12],
  trapecio: [4, 12],
  cuadriceps: [10, 20],
  isquios: [10, 20],
  gluteos: [10, 20],
  aductores: [4, 12],
  pantorrillas: [8, 16],
  abdomen: [6, 16],
  lumbar: [2, 10],
  cuello: [0, 8],
};

export type PlanExercise = {
  slug: string;
  name: string;
  equipment: string;
  primary: Muscle[];
  secondary: Muscle[];
  sets: number;
  repMin: number;
  repMax: number;
  /** Repeticiones en reserva objetivo, p. ej. "1–2". */
  rir: string;
  restSeconds: number;
  /** Tempo excéntrica-pausa-concéntrica en segundos. */
  tempo: [number, number, number];
  /** Incremento de carga sugerido al completar el rango (kg). */
  loadStep: number;
  alternative: string;
  cues: string[];
  mistakes: string[];
  /** Ejemplo concreto para alguien que empieza el bloque. */
  example: string;
  optional?: boolean;
  note?: string;
};

export type PlanDay = {
  weekday: 1 | 2 | 3 | 4 | 5;
  short: string;
  name: string;
  focus: string;
  minutes: [number, number];
  warmup: { general: string[]; specific: string[]; ramp: string[] };
  exercises: PlanExercise[];
  finisher?: string;
};

const GENERAL_WARMUP = [
  "5–8 min de bici o elíptica suave (puedes conversar sin ahogarte).",
  "Respira por la nariz y sube el ritmo poco a poco en los últimos 2 min.",
];

const RAMP = (main: string) => [
  `${main}: barra vacía o 40 % × 10 reps lentas.`,
  "60 % × 6 reps.",
  "75 % × 4 reps.",
  "85–90 % × 1–2 reps (sin cansarte). Después empiezan las series efectivas.",
];

export const ROUTINE_NAME = "Hipertrofia 5 días · LuCare";

export const PLAN_DAYS: PlanDay[] = [
  {
    weekday: 1,
    short: "Lun",
    name: "Torso A",
    focus: "Pecho y espalda pesados + brazos en estiramiento",
    minutes: [95, 115],
    warmup: {
      general: GENERAL_WARMUP,
      specific: [
        "Círculos de brazos y dislocaciones con banda × 15.",
        "Rotación externa con banda × 15 por lado (manguito rotador).",
        "Flexiones lentas × 10 y colgarte de la barra 20 s.",
      ],
      ramp: RAMP("Press de banca"),
    },
    exercises: [
      {
        slug: "press-banca",
        name: "Press de banca con barra",
        equipment: "Barra + banco plano",
        primary: ["pecho"],
        secondary: ["hombro_frontal", "triceps"],
        sets: 4,
        repMin: 6,
        repMax: 8,
        rir: "1–2",
        restSeconds: 180,
        tempo: [3, 1, 1],
        loadStep: 2.5,
        alternative: "Press de banca con mancuernas o en máquina convergente",
        cues: [
          "Escápulas juntas y hacia abajo, como si guardaras los omóplatos en los bolsillos de atrás.",
          "Pies firmes en el suelo; ligero arco natural, glúteos en el banco.",
          "Baja la barra en 3 s hasta la parte baja del pecho, pausa de 1 s sin rebotar.",
          "Codos a ~45–60° del torso; empuja la barra hacia arriba y un poco hacia la cara.",
        ],
        mistakes: [
          "Rebotar la barra en el pecho.",
          "Abrir los codos a 90° (estresa el hombro).",
          "Despegar los glúteos del banco.",
        ],
        example: "Si haces 60 kg × 8 en las 4 series con RIR 1–2, la próxima semana sube a 62,5 kg.",
      },
      {
        slug: "remo-pecho-apoyado",
        name: "Remo con pecho apoyado",
        equipment: "Máquina T-bar o banco inclinado + mancuernas",
        primary: ["espalda_alta", "dorsal"],
        secondary: ["biceps", "hombro_posterior"],
        sets: 4,
        repMin: 8,
        repMax: 10,
        rir: "1–2",
        restSeconds: 150,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Remo con barra inclinado (Pendlay) o remo sentado en polea",
        cues: [
          "Pecho pegado al soporte todo el tiempo: así no haces trampa con la lumbar.",
          "Tira llevando los codos hacia la cadera y junta los omóplatos arriba 1 s.",
          "Deja que los hombros se estiren hacia adelante al bajar (rango completo).",
        ],
        mistakes: ["Despegar el pecho para impulsarte.", "Encoger los hombros hacia las orejas."],
        example: "Mancuernas de 26 kg × 10 en todas las series → sube a 28 kg.",
      },
      {
        slug: "press-inclinado-mancuernas",
        name: "Press inclinado con mancuernas",
        equipment: "Banco a 30° + mancuernas",
        primary: ["pecho"],
        secondary: ["hombro_frontal", "triceps"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1–2",
        restSeconds: 120,
        tempo: [3, 0, 1],
        loadStep: 2,
        alternative: "Press inclinado en máquina Smith",
        cues: [
          "Banco a 30°, no más: a 45° trabaja más el hombro que el pecho alto.",
          "Baja las mancuernas abiertas hasta sentir estiramiento en el pecho.",
          "Junta las mancuernas arriba sin chocarlas.",
        ],
        mistakes: ["Bajar a medias.", "Banco demasiado vertical."],
        example: "22 kg por mano × 12 en las 3 series → sube a 24 kg y vuelve a 8–9 reps.",
      },
      {
        slug: "jalon-neutro",
        name: "Jalón al pecho agarre neutro",
        equipment: "Polea alta + agarre en V o barra neutra",
        primary: ["dorsal"],
        secondary: ["biceps", "espalda_alta"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1–2",
        restSeconds: 120,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Dominadas asistidas",
        cues: [
          "Arriba, deja que los brazos se estiren del todo (estiramiento del dorsal).",
          "Tira llevando los codos hacia las costillas, pecho alto.",
          "Controla la subida 2 s.",
        ],
        mistakes: ["Echar el torso muy atrás.", "Tirar solo con los brazos."],
        example: "55 kg × 12, 12, 11 → mantén 55 kg hasta lograr 12, 12, 12.",
      },
      {
        slug: "elevacion-lateral-mancuerna",
        name: "Elevaciones laterales con mancuerna",
        equipment: "Mancuernas",
        primary: ["hombro_lateral"],
        secondary: ["trapecio"],
        sets: 4,
        repMin: 12,
        repMax: 20,
        rir: "0–1",
        restSeconds: 75,
        tempo: [2, 0, 1],
        loadStep: 1,
        alternative: "Elevación lateral en máquina",
        cues: [
          "Torso ligeramente inclinado adelante, brazos casi rectos.",
          "Sube 'empujando' las mancuernas hacia los lados, no hacia arriba; para a la altura del hombro.",
          "Meñique ligeramente más alto o neutro; nada de balanceo.",
        ],
        mistakes: ["Columpiarse con la espalda.", "Subir más allá del hombro encogiendo el trapecio."],
        example: "10 kg × 20 en todas las series → pasa a 12 kg.",
      },
      {
        slug: "curl-inclinado",
        name: "Curl inclinado con mancuernas",
        equipment: "Banco a 45–60° + mancuernas",
        primary: ["biceps"],
        secondary: ["antebrazo"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "0–1",
        restSeconds: 90,
        tempo: [3, 1, 1],
        loadStep: 1,
        alternative: "Curl en polea baja de espaldas a la polea (bayesian curl)",
        cues: [
          "Espalda apoyada y brazos colgando detrás del cuerpo: el bíceps trabaja estirado.",
          "Codos quietos; sube girando la palma hacia arriba.",
          "Baja en 3 s hasta extender casi por completo.",
        ],
        mistakes: ["Adelantar los codos al subir.", "Cortar el rango abajo."],
        example: "12 kg × 12 en las 3 series → sube a 14 kg.",
      },
      {
        slug: "extension-triceps-sobre-cabeza",
        name: "Extensión de tríceps sobre la cabeza en polea",
        equipment: "Polea + cuerda",
        primary: ["triceps"],
        secondary: [],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "0–1",
        restSeconds: 90,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Extensión sobre la cabeza con mancuerna a dos manos",
        cues: [
          "De espaldas a la polea, codos apuntando al techo y cerca de la cabeza.",
          "Baja hasta sentir el tríceps muy estirado detrás de la cabeza.",
          "Extiende sin mover los codos.",
        ],
        mistakes: ["Abrir los codos.", "Arquear mucho la lumbar."],
        example: "Estudios muestran ~40 % más crecimiento del tríceps con esta posición que con extensiones abajo.",
        note: "Ejercicio en estiramiento (Maeo et al. 2023).",
      },
      {
        slug: "face-pull",
        name: "Face pull con cuerda",
        equipment: "Polea a la altura de la cara + cuerda",
        primary: ["hombro_posterior"],
        secondary: ["espalda_alta", "trapecio"],
        sets: 2,
        repMin: 12,
        repMax: 20,
        rir: "1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Pájaros con mancuernas",
        cues: [
          "Tira la cuerda hacia la frente separando las manos.",
          "Termina con los pulgares apuntando atrás (rotación externa).",
        ],
        mistakes: ["Usar demasiado peso y tirar con la espalda baja."],
        example: "Buen cierre para salud de hombros.",
      },
    ],
  },
  {
    weekday: 2,
    short: "Mar",
    name: "Pierna A",
    focus: "Cuádriceps + isquios en estiramiento + pantorrilla y abdomen",
    minutes: [95, 115],
    warmup: {
      general: GENERAL_WARMUP,
      specific: [
        "Sentadilla copa (goblet) con mancuerna ligera × 10, pausa abajo 2 s.",
        "Balanceos de pierna adelante/atrás y laterales × 10 por lado.",
        "Puente de glúteo × 15 y tobillo a la pared × 10 por lado.",
      ],
      ramp: RAMP("Sentadilla"),
    },
    exercises: [
      {
        slug: "sentadilla-barra",
        name: "Sentadilla trasera con barra",
        equipment: "Rack + barra",
        primary: ["cuadriceps", "gluteos"],
        secondary: ["aductores", "lumbar"],
        sets: 4,
        repMin: 5,
        repMax: 8,
        rir: "2",
        restSeconds: 210,
        tempo: [3, 0, 1],
        loadStep: 5,
        alternative: "Sentadilla hack o sentadilla en Smith",
        cues: [
          "Barra sobre los trapecios, pies a la anchura de hombros y puntas algo abiertas.",
          "Respira hondo, aprieta el abdomen como si te fueran a golpear (bracing).",
          "Rodillas siguen la dirección de las puntas; baja hasta que la cadera pase la rodilla si tu movilidad lo permite.",
          "Sube empujando el suelo, pecho alto.",
        ],
        mistakes: ["Rodillas hacia adentro.", "Levantar los talones.", "Perder la tensión abajo."],
        example: "80 kg × 8 en las 4 series con RIR 2 → la próxima semana 85 kg.",
      },
      {
        slug: "peso-muerto-rumano",
        name: "Peso muerto rumano",
        equipment: "Barra o mancuernas",
        primary: ["isquios", "gluteos"],
        secondary: ["lumbar", "antebrazo"],
        sets: 3,
        repMin: 8,
        repMax: 10,
        rir: "2",
        restSeconds: 150,
        tempo: [3, 1, 1],
        loadStep: 5,
        alternative: "Peso muerto rumano con mancuernas",
        cues: [
          "Rodillas apenas flexionadas y fijas.",
          "Lleva la cadera hacia atrás como cerrando una puerta con el trasero; barra pegada a las piernas.",
          "Baja hasta sentir el estiramiento fuerte en los isquios (normalmente media tibia) con la espalda neutra.",
        ],
        mistakes: ["Redondear la espalda.", "Convertirlo en sentadilla doblando mucho las rodillas."],
        example: "70 kg × 10 en las 3 series → 75 kg.",
      },
      {
        slug: "prensa",
        name: "Prensa de piernas",
        equipment: "Máquina de prensa 45°",
        primary: ["cuadriceps"],
        secondary: ["gluteos", "aductores"],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "1",
        restSeconds: 120,
        tempo: [2, 1, 1],
        loadStep: 10,
        alternative: "Sentadilla búlgara",
        cues: [
          "Pies a la mitad de la plataforma, anchura de cadera.",
          "Baja hasta que las rodillas se acerquen al pecho sin que la pelvis se despegue.",
          "No bloquees las rodillas arriba.",
        ],
        mistakes: ["Despegar la lumbar del respaldo.", "Medio rango con mucho peso."],
        example: "160 kg × 15 en todas → 170 kg.",
      },
      {
        slug: "extension-cuadriceps",
        name: "Extensión de cuádriceps",
        equipment: "Máquina de extensiones",
        primary: ["cuadriceps"],
        secondary: [],
        sets: 3,
        repMin: 12,
        repMax: 15,
        rir: "0–1",
        restSeconds: 90,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Sentadilla sissy",
        cues: [
          "Ajusta el respaldo para que la rodilla quede alineada con el eje de la máquina.",
          "Pausa 1 s arriba apretando; baja controlado hasta 90° o más.",
          "Recuéstate un poco hacia atrás para estirar el recto femoral.",
        ],
        mistakes: ["Patear el peso.", "Levantar la cadera del asiento."],
        example: "La última serie puede ir al fallo.",
      },
      {
        slug: "curl-femoral-sentado",
        name: "Curl femoral sentado",
        equipment: "Máquina de curl sentado",
        primary: ["isquios"],
        secondary: [],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "0–1",
        restSeconds: 90,
        tempo: [3, 0, 1],
        loadStep: 2.5,
        alternative: "Curl femoral tumbado",
        cues: [
          "Inclina el torso hacia adelante: el isquio trabaja más estirado y crece más.",
          "Baja en 3 s hasta casi extender.",
        ],
        mistakes: ["Rango corto.", "Despegar la cadera."],
        example: "Sentado produce más hipertrofia que tumbado (Maeo et al. 2021).",
      },
      {
        slug: "talones-de-pie",
        name: "Elevación de talones de pie",
        equipment: "Máquina de gemelos, Smith o escalón",
        primary: ["pantorrillas"],
        secondary: [],
        sets: 4,
        repMin: 8,
        repMax: 12,
        rir: "0–1",
        restSeconds: 75,
        tempo: [2, 2, 1],
        loadStep: 5,
        alternative: "Elevación de talones en prensa",
        cues: [
          "Pausa de 2 s abajo con el talón lo más bajo posible (estiramiento).",
          "Sube a la punta máxima y aprieta 1 s.",
          "Rodillas casi rectas para el gemelo.",
        ],
        mistakes: ["Rebotar abajo.", "Rango corto con mucho peso."],
        example: "Las pausas abajo eliminan el 'efecto resorte' del tendón de Aquiles.",
      },
      {
        slug: "crunch-polea",
        name: "Crunch en polea",
        equipment: "Polea alta + cuerda",
        primary: ["abdomen"],
        secondary: [],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Crunch en máquina",
        cues: [
          "De rodillas, cuerda junto a la cabeza.",
          "Enrolla la columna llevando las costillas hacia la pelvis; la cadera no se mueve.",
        ],
        mistakes: ["Tirar con los brazos.", "Sentarse sobre los talones."],
        example: "Cuando logres 15 reps limpias en todas, sube un bloque.",
      },
    ],
  },
  {
    weekday: 3,
    short: "Mié",
    name: "Hombros y brazos",
    focus: "Deltoides completos, bíceps, tríceps, antebrazo y trapecio",
    minutes: [90, 110],
    warmup: {
      general: GENERAL_WARMUP,
      specific: [
        "Rotación externa e interna con banda × 15.",
        "Elevaciones en Y con discos de 2,5 kg × 12.",
        "Curl y extensión de tríceps con banda × 15 para calentar codos.",
      ],
      ramp: RAMP("Press de hombro"),
    },
    exercises: [
      {
        slug: "press-hombro-mancuernas",
        name: "Press de hombro sentado con mancuernas",
        equipment: "Banco a 80–90° + mancuernas",
        primary: ["hombro_frontal"],
        secondary: ["hombro_lateral", "triceps"],
        sets: 4,
        repMin: 6,
        repMax: 10,
        rir: "1–2",
        restSeconds: 150,
        tempo: [2, 0, 1],
        loadStep: 2,
        alternative: "Press militar con barra de pie o máquina de hombro",
        cues: [
          "Mancuernas a la altura de las orejas al bajar, codos ligeramente adelante.",
          "Sube sin chocar arriba y sin arquear la lumbar.",
        ],
        mistakes: ["Arquear la espalda.", "Bajar sólo hasta la frente."],
        example: "24 kg × 10 en las 4 series → 26 kg.",
      },
      {
        slug: "elevacion-lateral-polea",
        name: "Elevación lateral en polea a una mano",
        equipment: "Polea baja",
        primary: ["hombro_lateral"],
        secondary: [],
        sets: 4,
        repMin: 10,
        repMax: 15,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 0, 1],
        loadStep: 1.25,
        alternative: "Elevación lateral tumbado de lado (lying lateral raise)",
        cues: [
          "Cable por detrás del cuerpo: la tensión empieza desde abajo.",
          "Sube hasta la altura del hombro, baja en 2 s.",
        ],
        mistakes: ["Inclinarte demasiado para mover más peso."],
        example: "Haz primero el brazo más débil y repite las mismas reps con el otro.",
      },
      {
        slug: "pajaros-maquina",
        name: "Pájaros en máquina (reverse pec deck)",
        equipment: "Máquina pec deck invertida",
        primary: ["hombro_posterior"],
        secondary: ["espalda_alta"],
        sets: 3,
        repMin: 12,
        repMax: 20,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Pájaros con mancuernas inclinado",
        cues: [
          "Brazos casi rectos; abre en arco amplio.",
          "Piensa en llevar las manos lejos, no en juntar omóplatos.",
        ],
        mistakes: ["Encoger los hombros."],
        example: "El deltoides posterior responde muy bien a reps altas.",
      },
      {
        slug: "curl-barra-ez",
        name: "Curl con barra EZ",
        equipment: "Barra Z",
        primary: ["biceps"],
        secondary: ["antebrazo"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1",
        restSeconds: 90,
        tempo: [2, 0, 1],
        loadStep: 2.5,
        alternative: "Curl en máquina predicador",
        cues: [
          "Codos pegados a los costados.",
          "Sube sin balancear el torso; baja hasta extender.",
        ],
        mistakes: ["Columpiarse.", "Adelantar los codos."],
        example: "30 kg × 12 en todas → 32,5 kg.",
      },
      {
        slug: "press-frances",
        name: "Press francés con barra EZ",
        equipment: "Barra Z + banco plano",
        primary: ["triceps"],
        secondary: [],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1",
        restSeconds: 90,
        tempo: [3, 0, 1],
        loadStep: 2.5,
        alternative: "Extensión de tríceps tumbado con mancuernas",
        cues: [
          "Baja la barra detrás de la cabeza (no a la frente) para estirar más el tríceps.",
          "Codos apuntando al techo, algo inclinados hacia atrás.",
        ],
        mistakes: ["Abrir mucho los codos.", "Bajar demasiado rápido (cuida el codo)."],
        example: "Si te molesta el codo, cambia a la alternativa con mancuernas.",
      },
      {
        slug: "curl-martillo",
        name: "Curl martillo",
        equipment: "Mancuernas o cuerda en polea",
        primary: ["antebrazo", "biceps"],
        secondary: [],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "0–1",
        restSeconds: 75,
        tempo: [2, 0, 1],
        loadStep: 1,
        alternative: "Curl martillo cruzado al pecho",
        cues: ["Palmas mirándose entre sí todo el recorrido.", "Codos quietos."],
        mistakes: ["Girar la muñeca."],
        example: "Trabaja braquial y braquiorradial: brazo más grueso.",
      },
      {
        slug: "pushdown-cuerda",
        name: "Extensión de tríceps en polea con cuerda",
        equipment: "Polea alta + cuerda",
        primary: ["triceps"],
        secondary: [],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Extensión con barra recta en polea",
        cues: ["Codos pegados a las costillas.", "Abre la cuerda abajo y aprieta 1 s."],
        mistakes: ["Inclinarse encima del peso.", "Mover los hombros."],
        example: "Última serie al fallo.",
      },
      {
        slug: "munecas-superserie",
        name: "Curl de muñeca + extensión de muñeca (superserie)",
        equipment: "Barra o mancuernas ligeras",
        primary: ["antebrazo"],
        secondary: [],
        sets: 2,
        repMin: 15,
        repMax: 20,
        rir: "0–1",
        restSeconds: 45,
        tempo: [2, 1, 1],
        loadStep: 1,
        alternative: "Paseo del granjero 2 × 30–40 m",
        cues: [
          "Antebrazos apoyados en los muslos o el banco, muñeca fuera.",
          "Recorrido completo: deja rodar la barra hasta los dedos.",
        ],
        mistakes: ["Usar demasiado peso."],
        example: "Haz curl de muñeca y sin descanso las extensiones.",
      },
      {
        slug: "encogimientos",
        name: "Encogimientos con mancuernas",
        equipment: "Mancuernas pesadas",
        primary: ["trapecio"],
        secondary: ["antebrazo"],
        sets: 2,
        repMin: 10,
        repMax: 15,
        rir: "1",
        restSeconds: 60,
        tempo: [1, 2, 1],
        loadStep: 2,
        alternative: "Encogimientos en máquina o Smith",
        cues: ["Sube los hombros hacia las orejas, pausa 2 s arriba.", "Sin girar los hombros."],
        mistakes: ["Rango corto."],
        example: "34 kg por mano × 15 → 36 kg.",
      },
      {
        slug: "cuello-banda",
        name: "Flexión y extensión de cuello (opcional)",
        equipment: "Disco ligero sobre una toalla o banda",
        primary: ["cuello"],
        secondary: [],
        sets: 2,
        repMin: 15,
        repMax: 20,
        rir: "2–3",
        restSeconds: 45,
        tempo: [2, 1, 2],
        loadStep: 1,
        alternative: "Isometría de cuello contra la mano 4 × 15 s",
        cues: ["Movimiento lento y controlado.", "Empieza muy ligero: sólo 2,5–5 kg."],
        mistakes: ["Movimientos bruscos."],
        example: "Opcional: hazlo sólo si te sobra tiempo y sin dolor.",
        optional: true,
      },
    ],
  },
  {
    weekday: 4,
    short: "Jue",
    name: "Torso B",
    focus: "Espalda vertical, pecho alto, hombro lateral y posterior",
    minutes: [90, 110],
    warmup: {
      general: GENERAL_WARMUP,
      specific: [
        "Colgarte de la barra 2 × 20 s.",
        "Pull-aparts con banda × 20.",
        "Flexiones inclinadas × 10.",
      ],
      ramp: RAMP("Dominadas (con lastre o asistidas)"),
    },
    exercises: [
      {
        slug: "dominadas",
        name: "Dominadas",
        equipment: "Barra fija (lastre si haces más de 10)",
        primary: ["dorsal"],
        secondary: ["biceps", "espalda_alta"],
        sets: 4,
        repMin: 6,
        repMax: 10,
        rir: "1–2",
        restSeconds: 150,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Dominadas asistidas o jalón al pecho",
        cues: [
          "Empieza colgado con brazos totalmente estirados.",
          "Primero baja los hombros, luego sube llevando el pecho a la barra.",
          "Baja controlado 2 s.",
        ],
        mistakes: ["Medio rango.", "Patear para subir."],
        example: "Si ya haces 4 × 10, añade 2,5 kg con cinturón de lastre.",
      },
      {
        slug: "press-inclinado-barra",
        name: "Press inclinado con barra",
        equipment: "Banco a 30° + barra o Smith",
        primary: ["pecho"],
        secondary: ["hombro_frontal", "triceps"],
        sets: 3,
        repMin: 6,
        repMax: 10,
        rir: "1–2",
        restSeconds: 150,
        tempo: [3, 1, 1],
        loadStep: 2.5,
        alternative: "Press inclinado en máquina",
        cues: [
          "Barra a la parte alta del pecho, bajo la clavícula.",
          "Escápulas atrás y abajo como en el banca.",
        ],
        mistakes: ["Rebotar.", "Muñecas dobladas hacia atrás."],
        example: "50 kg × 10 en todas → 52,5 kg.",
      },
      {
        slug: "remo-mancuerna",
        name: "Remo con mancuerna a una mano",
        equipment: "Mancuerna + banco",
        primary: ["dorsal", "espalda_alta"],
        secondary: ["biceps", "hombro_posterior"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1",
        restSeconds: 90,
        tempo: [2, 1, 1],
        loadStep: 2,
        alternative: "Remo en máquina unilateral",
        cues: [
          "Rodilla y mano en el banco, espalda plana.",
          "Tira la mancuerna hacia la cadera en arco; estira abajo.",
        ],
        mistakes: ["Girar el torso para subir más peso."],
        example: "32 kg × 12 por lado → 34 kg.",
      },
      {
        slug: "fondos",
        name: "Fondos en paralelas",
        equipment: "Paralelas (con lastre o asistidos)",
        primary: ["pecho", "triceps"],
        secondary: ["hombro_frontal"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1–2",
        restSeconds: 120,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Press de pecho en máquina",
        cues: [
          "Torso ligeramente inclinado adelante para enfocar pecho.",
          "Baja hasta que el hombro quede un poco por debajo del codo, sin dolor.",
        ],
        mistakes: ["Bajar demasiado si te molesta el hombro.", "Encoger los hombros."],
        example: "Si haces 3 × 12 con tu peso, añade 5 kg.",
      },
      {
        slug: "pullover-polea",
        name: "Pullover en polea con brazos rectos",
        equipment: "Polea alta + cuerda o barra",
        primary: ["dorsal"],
        secondary: [],
        sets: 2,
        repMin: 12,
        repMax: 15,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Pullover con mancuerna",
        cues: ["Cadera atrás, brazos casi rectos.", "Lleva las manos hasta los muslos con el dorsal."],
        mistakes: ["Doblar los codos y convertirlo en tríceps."],
        example: "Excelente para sentir el dorsal sin cansar el bíceps.",
      },
      {
        slug: "aperturas-polea",
        name: "Aperturas en polea o pec deck",
        equipment: "Poleas o máquina pec deck",
        primary: ["pecho"],
        secondary: [],
        sets: 2,
        repMin: 12,
        repMax: 15,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Aperturas con mancuernas",
        cues: ["Codos ligeramente flexionados y fijos.", "Abre hasta sentir estiramiento; abraza un árbol al cerrar."],
        mistakes: ["Convertirlo en press doblando los codos."],
        example: "Última serie al fallo.",
      },
      {
        slug: "elevacion-lateral-mancuerna-b",
        name: "Elevaciones laterales con mancuerna",
        equipment: "Mancuernas",
        primary: ["hombro_lateral"],
        secondary: ["trapecio"],
        sets: 3,
        repMin: 12,
        repMax: 20,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 0, 1],
        loadStep: 1,
        alternative: "Elevación lateral en máquina",
        cues: ["Igual que el lunes: sin balanceo, hasta la altura del hombro."],
        mistakes: ["Columpiarse."],
        example: "Puedes terminar con 10 reps parciales en la parte baja.",
      },
      {
        slug: "face-pull-b",
        name: "Face pull con cuerda",
        equipment: "Polea + cuerda",
        primary: ["hombro_posterior"],
        secondary: ["espalda_alta", "trapecio"],
        sets: 3,
        repMin: 12,
        repMax: 20,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 2.5,
        alternative: "Pájaros en máquina",
        cues: ["Tira hacia la frente abriendo la cuerda.", "Pulgares hacia atrás al final."],
        mistakes: ["Usar la lumbar."],
        example: "Cierra la semana de torso cuidando los hombros.",
      },
    ],
  },
  {
    weekday: 5,
    short: "Vie",
    name: "Pierna B",
    focus: "Glúteos e isquios + cuádriceps, aductores, sóleo y abdomen",
    minutes: [95, 115],
    warmup: {
      general: GENERAL_WARMUP,
      specific: [
        "Puente de glúteo con pausa × 15.",
        "Zancadas sin peso caminando × 10 por pierna.",
        "Bisagra de cadera con palo × 10.",
      ],
      ramp: RAMP("Sentadilla hack"),
    },
    exercises: [
      {
        slug: "sentadilla-hack",
        name: "Sentadilla hack",
        equipment: "Máquina hack o prensa inclinada",
        primary: ["cuadriceps", "gluteos"],
        secondary: ["aductores"],
        sets: 4,
        repMin: 8,
        repMax: 12,
        rir: "1–2",
        restSeconds: 150,
        tempo: [3, 1, 1],
        loadStep: 5,
        alternative: "Sentadilla frontal o sentadilla en Smith",
        cues: [
          "Espalda pegada al respaldo, pies a la mitad de la plataforma.",
          "Baja profundo con pausa de 1 s abajo.",
        ],
        mistakes: ["Rango corto.", "Rodillas hacia dentro."],
        example: "100 kg × 12 en todas → 105 kg.",
      },
      {
        slug: "curl-femoral-tumbado",
        name: "Curl femoral tumbado",
        equipment: "Máquina de curl tumbado",
        primary: ["isquios"],
        secondary: ["pantorrillas"],
        sets: 4,
        repMin: 8,
        repMax: 12,
        rir: "0–1",
        restSeconds: 90,
        tempo: [3, 0, 1],
        loadStep: 2.5,
        alternative: "Curl nórdico asistido",
        cues: ["Cadera pegada al banco.", "Baja en 3 s hasta extender casi por completo."],
        mistakes: ["Levantar la cadera."],
        example: "Completa el trabajo de isquios del martes.",
      },
      {
        slug: "hip-thrust",
        name: "Hip thrust con barra",
        equipment: "Barra + banco + almohadilla",
        primary: ["gluteos"],
        secondary: ["isquios"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1",
        restSeconds: 120,
        tempo: [2, 2, 1],
        loadStep: 5,
        alternative: "Hip thrust en máquina o puente de glúteo",
        cues: [
          "Escápulas apoyadas en el banco, barra sobre la cadera.",
          "Barbilla al pecho y costillas abajo; sube hasta alinear torso y muslos.",
          "Pausa de 2 s arriba apretando glúteos.",
        ],
        mistakes: ["Arquear la lumbar arriba."],
        example: "100 kg × 12 → 105 kg.",
      },
      {
        slug: "bulgara",
        name: "Sentadilla búlgara con mancuernas",
        equipment: "Banco + mancuernas",
        primary: ["gluteos", "cuadriceps"],
        secondary: ["aductores"],
        sets: 3,
        repMin: 8,
        repMax: 12,
        rir: "1–2",
        restSeconds: 90,
        tempo: [2, 1, 1],
        loadStep: 2,
        alternative: "Zancadas caminando",
        cues: [
          "Pie de atrás sobre el banco; paso largo con el de adelante.",
          "Torso un poco inclinado = más glúteo.",
          "Baja hasta que la rodilla de atrás casi toque el suelo.",
        ],
        mistakes: ["Paso demasiado corto.", "Rodilla de adelante hacia dentro."],
        example: "Series por pierna; empieza con la pierna débil.",
      },
      {
        slug: "hiperextension",
        name: "Hiperextensión 45° enfoque glúteo-isquio",
        equipment: "Banco de hiperextensiones",
        primary: ["isquios", "gluteos"],
        secondary: ["lumbar"],
        sets: 2,
        repMin: 10,
        repMax: 15,
        rir: "1",
        restSeconds: 75,
        tempo: [2, 1, 1],
        loadStep: 5,
        alternative: "Buenos días ligeros",
        cues: ["Bisagra de cadera con espalda neutra.", "Sube apretando glúteos, sin hiperextender la lumbar."],
        mistakes: ["Arquear de más arriba."],
        example: "Agrega un disco al pecho cuando superes 15 reps.",
      },
      {
        slug: "aduccion",
        name: "Aducción en máquina",
        equipment: "Máquina de aductores",
        primary: ["aductores"],
        secondary: [],
        sets: 2,
        repMin: 12,
        repMax: 15,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 5,
        alternative: "Sentadilla sumo con mancuerna",
        cues: ["Abre hasta un estiramiento cómodo.", "Inclina el torso adelante para más rango."],
        mistakes: ["Soltar el peso de golpe."],
        example: "Los aductores son un músculo grande de la pierna: no los olvides.",
      },
      {
        slug: "talones-sentado",
        name: "Elevación de talones sentado",
        equipment: "Máquina de gemelos sentado",
        primary: ["pantorrillas"],
        secondary: [],
        sets: 4,
        repMin: 12,
        repMax: 20,
        rir: "0–1",
        restSeconds: 60,
        tempo: [2, 2, 1],
        loadStep: 5,
        alternative: "Talones sentado con mancuerna en las rodillas",
        cues: ["Rodillas a 90° = trabaja el sóleo.", "Pausa de 2 s abajo, sube al máximo."],
        mistakes: ["Rebotar."],
        example: "Complementa el gemelo del martes.",
      },
      {
        slug: "elevacion-piernas-colgado",
        name: "Elevación de piernas colgado",
        equipment: "Barra fija o silla romana",
        primary: ["abdomen"],
        secondary: [],
        sets: 3,
        repMin: 10,
        repMax: 15,
        rir: "1",
        restSeconds: 60,
        tempo: [2, 1, 1],
        loadStep: 0,
        alternative: "Elevación de rodillas en silla romana",
        cues: ["Enrolla la pelvis hacia arriba, no sólo subas las piernas.", "Sin balanceo."],
        mistakes: ["Columpiarse."],
        example: "Si es fácil, piernas rectas o un balón medicinal entre los pies.",
      },
    ],
  },
];

/** Plan de bloque de 6 semanas (5 de progreso + 1 de descarga). */
export const MESOCYCLE: { week: number; label: string; rir: string; sets: string; note: string }[] = [
  { week: 1, label: "Adaptación", rir: "3", sets: "−1 serie por ejercicio", note: "Aprende la técnica y encuentra tus pesos." },
  { week: 2, label: "Acumulación", rir: "2", sets: "Series del plan", note: "Doble progresión: suma reps o peso." },
  { week: 3, label: "Acumulación", rir: "1–2", sets: "Series del plan", note: "Sigue sumando; anota todo." },
  { week: 4, label: "Intensificación", rir: "1", sets: "Series del plan", note: "Aislamientos: última serie al fallo." },
  { week: 5, label: "Pico", rir: "0–1", sets: "+1 serie en músculos rezagados", note: "Semana más dura del bloque." },
  { week: 6, label: "Descarga", rir: "4", sets: "Mitad de series", note: "Mismo peso o −10 %. Recupérate y vuelve a empezar más fuerte." },
];

export const PROGRESSION_RULES: string[] = [
  "Doble progresión: trabaja dentro del rango (p. ej. 8–12). Cuando hagas el máximo del rango en TODAS las series con el RIR indicado, sube el peso el siguiente día.",
  "Al subir el peso es normal volver al mínimo del rango; vuelve a sumar repeticiones semana a semana.",
  "Si una semana no mejoras, mantén el peso. Si dos semanas seguidas bajas, revisa sueño, comida o haz descarga antes.",
  "RIR = repeticiones que te quedan en el tanque. RIR 1 = podrías hacer 1 más con buena técnica.",
  "Calentamiento: no cuenta como serie efectiva. Sólo cuentan las series duras.",
  "Proteína ~1,6–2,2 g/kg al día y 7–9 h de sueño: sin eso no hay progresión máxima.",
];

export const SOURCES: { label: string; url: string }[] = [
  { label: "Pelland et al. 2025 · Volumen y frecuencia (Sports Medicine)", url: "https://link.springer.com/article/10.1007/s40279-025-02344-w" },
  { label: "Schoenfeld et al. 2017 · Dosis-respuesta de volumen", url: "https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+2017+dose-response+weekly+resistance+training+volume+muscle+mass" },
  { label: "Schoenfeld et al. 2016 · Frecuencia de entrenamiento", url: "https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+2016+effects+of+resistance+training+frequency+hypertrophy+meta-analysis" },
  { label: "Robinson et al. 2024 · Proximidad al fallo", url: "https://pubmed.ncbi.nlm.nih.gov/?term=Robinson+2024+proximity+to+failure+resistance+training+meta-regression" },
  { label: "Maeo et al. 2023 · Tríceps en estiramiento", url: "https://pubmed.ncbi.nlm.nih.gov/?term=Maeo+2023+triceps+overhead+extension+hypertrophy" },
  { label: "Maeo et al. 2021 · Curl femoral sentado vs tumbado", url: "https://pubmed.ncbi.nlm.nih.gov/?term=Maeo+2021+seated+versus+prone+leg+curl+hamstrings" },
];

export function normalizeExerciseName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const BY_NAME = new Map<string, PlanExercise>();
for (const day of PLAN_DAYS) {
  for (const ex of day.exercises) {
    const key = normalizeExerciseName(ex.name);
    if (!BY_NAME.has(key)) BY_NAME.set(key, ex);
  }
}

/** Busca la ficha del plan para un ejercicio guardado por nombre. */
export function findPlanExercise(name: string): PlanExercise | null {
  return BY_NAME.get(normalizeExerciseName(name)) ?? null;
}

/** Nombre de plantilla que se guarda al instalar la rutina. */
export function templateNameFor(day: PlanDay): string {
  return `${day.short} · ${day.name}`;
}

/** Texto corto que va en el campo "máquina" del ejercicio guardado. */
export function prescriptionLabel(ex: PlanExercise): string {
  return `${ex.sets}×${ex.repMin}–${ex.repMax} · RIR ${ex.rir}`;
}

export type MuscleVolume = { muscle: Muscle; sets: number; direct: number; days: number };

/** Series semanales por músculo (conteo fraccional: directa 1, indirecta 0,5). */
export function weeklyVolume(days: PlanDay[] = PLAN_DAYS, includeOptional = false): MuscleVolume[] {
  const acc = new Map<Muscle, { sets: number; direct: number; days: Set<number> }>();
  for (const day of days) {
    for (const ex of day.exercises) {
      if (ex.optional && !includeOptional) continue;
      const add = (m: Muscle, w: number) => {
        const cur = acc.get(m) ?? { sets: 0, direct: 0, days: new Set<number>() };
        cur.sets += ex.sets * w;
        if (w === 1) cur.direct += ex.sets;
        cur.days.add(day.weekday);
        acc.set(m, cur);
      };
      ex.primary.forEach((m) => add(m, 1));
      ex.secondary.forEach((m) => add(m, 0.5));
    }
  }
  return (Object.keys(MUSCLE_LABEL) as Muscle[])
    .filter((m) => acc.has(m))
    .map((m) => {
      const v = acc.get(m)!;
      return { muscle: m, sets: v.sets, direct: v.direct, days: v.days.size };
    });
}

export function daySetCount(day: PlanDay): number {
  return day.exercises.filter((e) => !e.optional).reduce((a, e) => a + e.sets, 0);
}

export type SetLike = { reps: number | null; weight_kg: number | null; completed_at: string; session_id: string };

export type ProgressionHint = {
  kind: "subir" | "reps" | "mantener" | "nuevo";
  weight: number | null;
  reps: number;
  text: string;
};

/**
 * Doble progresión a partir de la última sesión registrada para el ejercicio.
 * - Todas las series en el máximo del rango → sube `loadStep` kg.
 * - Si no → mismo peso, intenta +1 rep en la serie más floja.
 */
export function progressionHint(ex: PlanExercise, history: SetLike[]): ProgressionHint {
  const withWeight = history.filter((s) => s.reps != null);
  if (withWeight.length === 0) {
    return {
      kind: "nuevo",
      weight: null,
      reps: ex.repMax,
      text: `Primera vez: elige un peso con el que llegues a ${ex.repMax} reps dejando ${ex.rir} en reserva.`,
    };
  }
  const sorted = [...withWeight].sort(
    (a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime(),
  );
  const lastSession = sorted[0].session_id;
  const last = sorted.filter((s) => s.session_id === lastSession);
  const topWeight = Math.max(...last.map((s) => s.weight_kg ?? 0));
  const atTop = last.filter((s) => (s.weight_kg ?? 0) === topWeight);
  const minReps = Math.min(...atTop.map((s) => s.reps ?? 0));
  const allTop = atTop.length >= Math.min(ex.sets, 2) && minReps >= ex.repMax;
  if (allTop && ex.loadStep > 0) {
    const next = Math.round((topWeight + ex.loadStep) * 100) / 100;
    return {
      kind: "subir",
      weight: next,
      reps: ex.repMin,
      text: `¡Completaste el rango! Sube a ${next} kg y apunta a ${ex.repMin}+ reps.`,
    };
  }
  if (minReps < ex.repMin) {
    return {
      kind: "mantener",
      weight: topWeight || null,
      reps: ex.repMin,
      text: `Mantén ${topWeight} kg y busca llegar a ${ex.repMin} reps en todas las series.`,
    };
  }
  const target = Math.min(ex.repMax, minReps + 1);
  return {
    kind: "reps",
    weight: topWeight || null,
    reps: target,
    text: `Mantén ${topWeight} kg e intenta ${target} reps (última vez: ${minReps}).`,
  };
}
