/** Constantes centralizadas del juego (mundo, jugador, movimiento y UI). */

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

// ---------------------------------------------------------------------------
// Jugador
// ---------------------------------------------------------------------------
export const PLAYER_RADIUS = 24
export const PLAYER_COLOR = 0xf43f5e
export const PLAYER_STROKE_COLOR = 0x0b1220
export const PLAYER_STROKE_WIDTH = 3
export const PLAYER_STROKE_ALPHA = 0.6
export const PLAYER_DEPTH = 1
export const PLAYER_HIGHLIGHT_OFFSET_X = -7
export const PLAYER_HIGHLIGHT_OFFSET_Y = -7
export const PLAYER_HIGHLIGHT_RADIUS = 8
export const PLAYER_HIGHLIGHT_COLOR = 0xffffff
export const PLAYER_HIGHLIGHT_ALPHA = 0.15
export const PLAYER_LABEL_FONT_FAMILY = 'Arial, sans-serif'
export const PLAYER_LABEL_FONT_SIZE = '18px'
export const PLAYER_LABEL_COLOR = '#ffffff'
export const PLAYER_LABEL_STROKE_COLOR = '#0b1220'
export const PLAYER_LABEL_STROKE_WIDTH = 4
export const SPAWN_MARGIN = 320
export const DEFAULT_PLAYER_NAME = 'Invitado'
export const MAX_NAME_LENGTH = 16

// ---------------------------------------------------------------------------
// Movimiento
// ---------------------------------------------------------------------------
export const MOVE_SPEED = 270
export const MOVEMENT_SMOOTHING = 8
/** Zona muerta: dentro de este radio el jugador no se mueve. */
export const MOVE_DEAD_ZONE = 4
/** Distancia a la que empieza a frenar para no temblar sobre el cursor. */
export const MOVE_BRAKE_DISTANCE = 45

// ---------------------------------------------------------------------------
// Escena y cámara
// ---------------------------------------------------------------------------
export const SCENE_KEY = 'GameScene'
export const CAMERA_BACKGROUND_COLOR = '#ffffff'
export const CAMERA_FOLLOW_LERP = 0.15
export const POINTER_COUNT = 2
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