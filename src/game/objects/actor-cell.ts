import Phaser from 'phaser'
import {
    CELL_MERGE_DELAY_MS,
    MAX_DELTA_MS,
    MIN_SPEED_FACTOR,
    MOVE_BRAKE_DISTANCE,
    MOVE_DEAD_ZONE,
    MOVE_SPEED,
    MOVEMENT_SMOOTHING,
    ACTOR_COLOR,
    ACTOR_DEPTH,
    ACTOR_HIGHLIGHT_ALPHA,
    ACTOR_HIGHLIGHT_COLOR,
    ACTOR_HIGHLIGHT_OFFSET_X,
    ACTOR_HIGHLIGHT_OFFSET_Y,
    ACTOR_HIGHLIGHT_RADIUS,
    ACTOR_LABEL_COLOR,
    ACTOR_LABEL_FONT_FAMILY,
    ACTOR_LABEL_FONT_SIZE,
    ACTOR_LABEL_MAX_FONT_SIZE,
    ACTOR_LABEL_STROKE_COLOR,
    ACTOR_LABEL_STROKE_WIDTH,
    ACTOR_MAX_MASS,
    ACTOR_RADIUS,
    ACTOR_START_MASS,
    ACTOR_STROKE_ALPHA,
    ACTOR_STROKE_COLOR,
    ACTOR_STROKE_WIDTH,
    ACTOR_VISUAL_MAX_SCALE,
    SPEED_MASS_EXPONENT,
    WORLD_SIZE,
    massToRadius,
} from '../constants'

/** Una célula de actor con dibujo, cuerpo físico, masa y movimiento propios. */
export class ActorCell extends Phaser.GameObjects.Container {
    private vx = 0
    private vy = 0
    private mass = ACTOR_START_MASS
    private mergeDelay = 0
    private labelFontSize = ACTOR_LABEL_FONT_SIZE
    private readonly target = new Phaser.Math.Vector2()

    private readonly cell: Phaser.GameObjects.Arc
    private readonly highlight: Phaser.GameObjects.Arc
    private readonly label: Phaser.GameObjects.Text

    constructor(scene: Phaser.Scene, x: number, y: number, name: string, color = ACTOR_COLOR) {
        super(scene, x, y)

        this.cell = scene.add.circle(0, 0, ACTOR_RADIUS, color)
        this.cell.setStrokeStyle(ACTOR_STROKE_WIDTH, ACTOR_STROKE_COLOR, ACTOR_STROKE_ALPHA)
        this.highlight = scene.add.circle(ACTOR_HIGHLIGHT_OFFSET_X, ACTOR_HIGHLIGHT_OFFSET_Y, ACTOR_HIGHLIGHT_RADIUS, ACTOR_HIGHLIGHT_COLOR, ACTOR_HIGHLIGHT_ALPHA)
        this.label = scene.add.text(0, 0, name, {
            fontFamily: ACTOR_LABEL_FONT_FAMILY,
            fontSize: `${ACTOR_LABEL_FONT_SIZE}px`,
            color: ACTOR_LABEL_COLOR,
            stroke: ACTOR_LABEL_STROKE_COLOR,
            strokeThickness: ACTOR_LABEL_STROKE_WIDTH,
        }).setOrigin(0.5)
        this.label.setResolution(globalThis.devicePixelRatio ?? 1)

        this.add([this.cell, this.highlight, this.label])
        this.setDepth(ACTOR_DEPTH)
        this.target.set(x, y)

        scene.physics.add.existing(this)
        const body = this.body as Phaser.Physics.Arcade.Body
        body.moves = false
        body.setAllowGravity(false)
        this.syncSize()
    }

    get radius() {
        return massToRadius(this.mass)
    }

    get currentMass() {
        return this.mass
    }

    get canMerge() {
        return this.mergeDelay <= 0
    }

    /** Saca una célula de la reserva (o reinicia la inicial) con una nueva masa y posición. */
    activate(x: number, y: number, mass: number, targetX: number, targetY: number) {
        this.setPosition(x, y)
        this.target.set(targetX, targetY)
        this.mass = mass
        this.vx = 0
        this.vy = 0
        this.mergeDelay = 0
        this.setActive(true).setVisible(true)

        this.syncSize()

        const body = this.body as Phaser.Physics.Arcade.Body
        body.updateFromGameObject()
        body.enable = true
    }

    /** Devuelve la célula a la reserva: deja de moverse y de colisionar. */
    deactivate() {
        this.setActive(false).setVisible(false)
        this.vx = 0
        this.vy = 0
        this.mergeDelay = 0
        ;(this.body as Phaser.Physics.Arcade.Body).enable = false
    }

    setTarget(x: number, y: number) {
        this.target.set(x, y)
    }

    addMass(amount: number) {
        this.mass = Math.min(ACTOR_MAX_MASS, this.mass + Math.max(0, amount))
        this.syncSize()
    }

    removeMass(amount: number) {
        this.mass = Math.max(0, this.mass - Math.max(0, amount))
        this.syncSize()
    }

    /** Desplaza la célula respetando los bordes del mundo (lo usa la colisión entre células). */
    translate(dx: number, dy: number) {
        this.x = Phaser.Math.Clamp(this.x + dx, this.radius, WORLD_SIZE - this.radius)
        this.y = Phaser.Math.Clamp(this.y + dy, this.radius, WORLD_SIZE - this.radius)
    }

    /** Se queda con la mitad de la masa y devuelve la otra mitad. */
    halveMass() {
        const separated = this.mass / 2
        this.mass -= separated
        this.startMergeCooldown()
        this.syncSize()
        return separated
    }

    /** Impulso de salida tras el split. La dirección ya debe estar normalizada. */
    launch(directionX: number, directionY: number, speed: number) {
        this.vx = directionX * speed
        this.vy = directionY * speed
        this.startMergeCooldown()
    }

    preUpdate(_time: number, delta: number) {
        const elapsed = Math.min(delta, MAX_DELTA_MS)
        const dt = elapsed / 1000

        if (this.mergeDelay > 0) {
            this.mergeDelay = Math.max(0, this.mergeDelay - elapsed)
        }

        const dx = this.target.x - this.x
        const dy = this.target.y - this.y
        const distance = Math.hypot(dx, dy)

        let desiredVx = 0
        let desiredVy = 0

        if (distance > MOVE_DEAD_ZONE) {
            const sizeFactor = this.mass > 0 ? Math.max(
                MIN_SPEED_FACTOR,
                Math.pow(ACTOR_START_MASS / this.mass, SPEED_MASS_EXPONENT)
            ) : MIN_SPEED_FACTOR

            const speed = MOVE_SPEED * sizeFactor * Math.min(1, distance / MOVE_BRAKE_DISTANCE)
            desiredVx = (dx / distance) * speed
            desiredVy = (dy / distance) * speed
        }

        // El impulso del split se amortigua con el mismo suavizado que el movimiento normal.
        const blend = 1 - Math.exp(-MOVEMENT_SMOOTHING * dt)
        this.vx += (desiredVx - this.vx) * blend
        this.vy += (desiredVy - this.vy) * blend

        this.x = Phaser.Math.Clamp(this.x + this.vx * dt, this.radius, WORLD_SIZE - this.radius)
        this.y = Phaser.Math.Clamp(this.y + this.vy * dt, this.radius, WORLD_SIZE - this.radius)
    }

    private startMergeCooldown() {
        this.mergeDelay = CELL_MERGE_DELAY_MS
    }

    private syncSize() {
        const newRadius = this.radius
        // Phaser dibuja primero las profundidades menores: la masa mayor queda encima.
        this.setDepth(ACTOR_DEPTH + Math.log2(this.mass / ACTOR_START_MASS))
        this.cell.setRadius(newRadius)
        this.setSize(newRadius * 2, newRadius * 2)
            ; (this.body as Phaser.Physics.Arcade.Body).setCircle(newRadius)

        const visualScale = Math.min(newRadius / ACTOR_RADIUS, ACTOR_VISUAL_MAX_SCALE)
        this.highlight.setPosition(
            ACTOR_HIGHLIGHT_OFFSET_X * visualScale,
            ACTOR_HIGHLIGHT_OFFSET_Y * visualScale
        )
        this.highlight.setRadius(ACTOR_HIGHLIGHT_RADIUS * visualScale)

        // Escalar un Text agranda su textura ya renderizada y difumina el nombre.
        // Lo redibujamos con el tamaño exacto (continuo); syncSize solo se llama
        // cuando cambia la masa, así que no se regenera la textura en cada frame.
        const fontSize = Phaser.Math.Clamp(
            Math.round(ACTOR_LABEL_FONT_SIZE * visualScale * 10) / 10,
            ACTOR_LABEL_FONT_SIZE,
            ACTOR_LABEL_MAX_FONT_SIZE
        )
        if (fontSize !== this.labelFontSize) {
            this.labelFontSize = fontSize
            this.label.setFontSize(fontSize)
        }
    }
}
