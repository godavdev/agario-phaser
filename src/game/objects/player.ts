import Phaser from 'phaser'
import { MAX_DELTA_MS, MIN_SPEED_FACTOR, MOVE_BRAKE_DISTANCE, MOVE_DEAD_ZONE, MOVE_SPEED, MOVEMENT_SMOOTHING, PLAYER_COLOR, PLAYER_DEPTH, PLAYER_HIGHLIGHT_ALPHA, PLAYER_HIGHLIGHT_COLOR, PLAYER_HIGHLIGHT_OFFSET_X, PLAYER_HIGHLIGHT_OFFSET_Y, PLAYER_HIGHLIGHT_RADIUS, PLAYER_LABEL_COLOR, PLAYER_LABEL_FONT_FAMILY, PLAYER_LABEL_FONT_SIZE, PLAYER_LABEL_STROKE_COLOR, PLAYER_LABEL_STROKE_WIDTH, PLAYER_MAX_MASS, PLAYER_RADIUS, PLAYER_START_MASS, PLAYER_STROKE_ALPHA, PLAYER_STROKE_COLOR, PLAYER_STROKE_WIDTH, PLAYER_VISUAL_MAX_SCALE, SPEED_MASS_EXPONENT, WORLD_SIZE, massToRadius } from '../constants'

export class Player extends Phaser.GameObjects.Container {
    private vx = 0
    private vy = 0
    private mass = PLAYER_START_MASS
    private target = new Phaser.Math.Vector2()

    private readonly cell: Phaser.GameObjects.Arc
    private readonly highlight: Phaser.GameObjects.Arc
    private readonly label: Phaser.GameObjects.Text

    constructor(scene: Phaser.Scene, x: number, y: number, name: string) {
        super(scene, x, y)

        this.cell = scene.add.circle(0, 0, PLAYER_RADIUS, PLAYER_COLOR)
        this.cell.setStrokeStyle(PLAYER_STROKE_WIDTH, PLAYER_STROKE_COLOR, PLAYER_STROKE_ALPHA)
        this.highlight = scene.add.circle(PLAYER_HIGHLIGHT_OFFSET_X, PLAYER_HIGHLIGHT_OFFSET_Y, PLAYER_HIGHLIGHT_RADIUS, PLAYER_HIGHLIGHT_COLOR, PLAYER_HIGHLIGHT_ALPHA)
        this.label = scene.add.text(0, 0, name, {
            fontFamily: PLAYER_LABEL_FONT_FAMILY,
            fontSize: PLAYER_LABEL_FONT_SIZE,
            color: PLAYER_LABEL_COLOR,
            stroke: PLAYER_LABEL_STROKE_COLOR,
            strokeThickness: PLAYER_LABEL_STROKE_WIDTH,
        }).setOrigin(0.5)

        this.add([this.cell, this.highlight, this.label])
        this.setDepth(PLAYER_DEPTH)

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

    setTarget(x: number, y: number) {
        this.target.set(x, y)
    }

    addMass(amount: number) {
        this.mass = Math.min(PLAYER_MAX_MASS, this.mass + Math.max(0, amount))
        this.syncSize()
    }

    preUpdate(_time: number, delta: number) {
        const dt = Math.min(delta, MAX_DELTA_MS) / 1000
        const dx = this.target.x - this.x
        const dy = this.target.y - this.y
        const distance = Math.hypot(dx, dy)

        let desiredVx = 0
        let desiredVy = 0

        if (distance > MOVE_DEAD_ZONE) {
            const sizeFactor = this.mass > 0 ? Math.max(
                MIN_SPEED_FACTOR,
                Math.pow(PLAYER_START_MASS / this.mass, SPEED_MASS_EXPONENT)
            ) : MIN_SPEED_FACTOR

            const speed = MOVE_SPEED * sizeFactor * Math.min(1, distance / MOVE_BRAKE_DISTANCE)
            desiredVx = (dx / distance) * speed
            desiredVy = (dy / distance) * speed
        }

        const blend = 1 - Math.exp(-MOVEMENT_SMOOTHING * dt)
        this.vx += (desiredVx - this.vx) * blend
        this.vy += (desiredVy - this.vy) * blend

        this.x = Phaser.Math.Clamp(this.x + this.vx * dt, this.radius, WORLD_SIZE - this.radius)
        this.y = Phaser.Math.Clamp(this.y + this.vy * dt, this.radius, WORLD_SIZE - this.radius)
    }

    private syncSize() {
        const newRadius = this.radius
        this.cell.setRadius(newRadius)
        this.setSize(newRadius * 2, newRadius * 2)
            ; (this.body as Phaser.Physics.Arcade.Body).setCircle(newRadius)

        const visualScale = Math.min(newRadius / PLAYER_RADIUS, PLAYER_VISUAL_MAX_SCALE)
        this.highlight.setPosition(
            PLAYER_HIGHLIGHT_OFFSET_X * visualScale,
            PLAYER_HIGHLIGHT_OFFSET_Y * visualScale
        )
        this.highlight.setRadius(PLAYER_HIGHLIGHT_RADIUS * visualScale)
        this.label.setScale(visualScale)
    }
}
