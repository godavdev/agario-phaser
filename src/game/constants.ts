/** Constantes centralizadas del juego (mundo, actores, movimiento y UI). */

// ---------------------------------------------------------------------------
// Mundo y rejilla
// ---------------------------------------------------------------------------
export const WORLD_SIZE = 3600
export const GRID_SIZE = 50
export const BACKGROUND_COLOR = 0xffffff
export const GRID_COLOR = 0x1e293b
export const GRID_LINE_WIDTH = 1
export const GRID_LINE_ALPHA = 0.6
export const BORDER_COLOR = 0x475569
export const BORDER_LINE_WIDTH = 7
export const BORDER_LINE_ALPHA = 1
export const BACKGROUND_DEPTH = -10


export const ACTOR_START_MASS = 100
/** Tope de masa: evita que el radio supere la mitad del mundo y rompa el clamp de posición. */
export const ACTOR_MAX_MASS = 25000
export const MASS_RADIUS_FACTOR = 2.4

export const massToRadius = (mass: number) => { return Math.sqrt(Math.max(0, mass)) * MASS_RADIUS_FACTOR }

export const SPEED_MASS_EXPONENT = 0.1
export const MIN_SPEED_FACTOR = 0.5

export const FOOD_COUNT = 500
export const FOOD_MIN_MASS = 4
export const FOOD_MAX_MASS = 12
export const FOOD_COLORS = [
    0xf43f5e, 0x6366f1, 0x22d3ee, 0x16a34a, 0xfacc15, 0xf97316, 0x8b5cf6,
    0x14b8a6, 0x10b981, 0x3b82f6, 0xf43f5e, 0xfbbf24, 0x84cc16, 0x06b6d4,
    0xe11d48, 0x7c3aed, 0xf59e0b, 0x10b981, 0x3b82f6,
]
export const FOOD_EDGE_MARGIN = 24
export const FOOD_DEPTH = 0
export const FOOD_CULL_MARGIN = 80
export const FOOD_CULL_INTERVAL = 6
export const BOT_COUNT = 20
export const BOT_THINK_INTERVAL_MS = 500
export const BOT_DANGER_DISTANCE = 400
export const BOT_SPLIT_RANGE = 850
export const BOT_SPLIT_COOLDOWN_MS = 3000
export const ACTOR_EAT_MASS_RATIO = 1.25
export const ACTOR_RESPAWN_DELAY_MS = 1500

// ---------------------------------------------------------------------------
// Actor
// ---------------------------------------------------------------------------
export const ACTOR_RADIUS = massToRadius(ACTOR_START_MASS)
export const ACTOR_COLOR = 0xf43f5e
export const ACTOR_STROKE_COLOR = 0x0b1220
export const ACTOR_STROKE_WIDTH = 3
export const ACTOR_STROKE_ALPHA = 0.6
export const ACTOR_DEPTH = 1
export const ACTOR_HIGHLIGHT_OFFSET_X = -7
export const ACTOR_HIGHLIGHT_OFFSET_Y = -7
export const ACTOR_HIGHLIGHT_RADIUS = 8
export const ACTOR_HIGHLIGHT_COLOR = 0xffffff
export const ACTOR_HIGHLIGHT_ALPHA = 0.15
/** Los elementos visuales escalan con la célula, pero se limitan para no resultar ilegibles. */
export const ACTOR_VISUAL_MAX_SCALE = 4
export const ACTOR_LABEL_FONT_FAMILY = 'Arial, sans-serif'
export const ACTOR_LABEL_FONT_SIZE = 18
/** Tope del nombre: un radio enorme no debe producir un texto desproporcionado. */
export const ACTOR_LABEL_MAX_FONT_SIZE = 36
export const ACTOR_LABEL_COLOR = '#ffffff'
export const ACTOR_LABEL_STROKE_COLOR = '#0b1220'
export const ACTOR_LABEL_STROKE_WIDTH = 4
export const SPAWN_MARGIN = 320
export const DEFAULT_ACTOR_NAME = 'Invitado'
export const MAX_NAME_LENGTH = 16

// ---------------------------------------------------------------------------
// Split y fusión de células
// ---------------------------------------------------------------------------
/** Máximo de células que puede tener cada actor. */
export const ACTOR_MAX_CELLS = 16
/** Masa mínima que debe tener una célula para poder dividirse. */
export const SPLIT_MIN_MASS = ACTOR_START_MASS * 2
/** Velocidad con la que sale disparada la célula recién creada. */
export const SPLIT_LAUNCH_SPEED = 1300
/** Distancia inicial entre las dos células para que no nazcan superpuestas. */
export const SPLIT_SPAWN_GAP = 4
/** Tiempo que debe pasar antes de que una célula pueda volver a fusionarse (ms). */
export const CELL_MERGE_DELAY_MS = 15000
/** Fracción del radio de la célula mayor dentro de la cual se fusionan dos células. */
export const CELL_MERGE_DISTANCE_FACTOR = 0.9

// ---------------------------------------------------------------------------
// Masa expulsada con W
// ---------------------------------------------------------------------------
/** Masa fija de cada pieza expulsada: siempre tiene el mismo tamaño. */
export const EJECT_MASS = 15
/** Masa mínima para expulsar: la inicial del actor más la pieza que se lanza. */
export const EJECT_MIN_CELL_MASS = ACTOR_START_MASS + EJECT_MASS
export const EJECT_LAUNCH_SPEED = 650
/** Desaceleración constante (px/s²): la pieza se detiene al agotar su velocidad. */
export const EJECT_DRAG = 900
/** Separación extra respecto al borde de la célula que la expulsa. */
export const EJECT_SPAWN_GAP = 3
/** Retardo antes de que una célula pueda volver a comer la masa que expulsó. */
export const EJECT_EAT_DELAY_MS = 500
/** Tope de piezas en la reserva; al llenarse se reutiliza la más antigua. */
export const MAX_EJECTED_MASSES = 100
export const EJECTED_MASS_COLOR = ACTOR_COLOR
export const EJECTED_MASS_STROKE_COLOR = ACTOR_STROKE_COLOR
export const EJECTED_MASS_STROKE_WIDTH = 1
export const EJECTED_MASS_DEPTH = 0.5

// ---------------------------------------------------------------------------
// Movimiento
// ---------------------------------------------------------------------------
export const MOVE_SPEED = 270
export const MOVEMENT_SMOOTHING = 8
/** Zona muerta: dentro de este radio el actor no se mueve. */
export const MOVE_DEAD_ZONE = 4
/** Distancia a la que empieza a frenar para no temblar sobre el cursor. */
export const MOVE_BRAKE_DISTANCE = 45

// ---------------------------------------------------------------------------
// Escena y cámara
// ---------------------------------------------------------------------------
export const SCENE_KEY = 'GameScene'
export const CAMERA_BACKGROUND_COLOR = '#ffffff'
export const CAMERA_FOLLOW_LERP = 0.15
export const MAX_DELTA_MS = 50

// ---------------------------------------------------------------------------
// Configuración de Phaser
// ---------------------------------------------------------------------------
export const GAME_WIDTH = '100%'
export const GAME_HEIGHT = '100%'
export const CANVAS_AUTO_ROUND = true
export const RENDER_ANTIALIAS = true
export const SHOW_BANNER = false
export const DISABLE_CONTEXT_MENU = true

// ---------------------------------------------------------------------------
// Menú de nickname
// ---------------------------------------------------------------------------
export const NICKNAME_STORAGE_KEY = 'agario:nickname'
export const RANDOM_NAMES = [
    'Agus', 'Beto', 'Carla', 'Dani', 'Eli', 'Fede', 'Gala', 'Hugo', 'Irene',
    'Javi', 'Lola', 'Mati', 'Nico', 'Oli', 'Pablo', 'Rafa', 'Sofi', 'Toni',
    'Vero', 'Zeta',
] as const
export const RANDOM_NAME_SUFFIX_MIN = 10
export const RANDOM_NAME_SUFFIX_RANGE = 90