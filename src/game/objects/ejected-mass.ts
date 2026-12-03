import Phaser from 'phaser'
import {
    EJECT_DRAG,
    EJECT_LAUNCH_SPEED,
    EJECT_MASS,
    EJECTED_MASS_COLOR,
    EJECTED_MASS_DEPTH,
    EJECTED_MASS_STROKE_COLOR,
    EJECTED_MASS_STROKE_WIDTH,
    massToRadius,
} from '../constants'
export class EjectedMass extends Phaser.GameObjects.Arc {
    readonly mass = EJECT_MASS
    readonly radius = massToRadius(EJECT_MASS)
    activatedAt = 0
    constructor(scene: Phaser.Scene, x = 0, y = 0) {
        super(scene, x, y, massToRadius(EJECT_MASS), 0, 360, false, EJECTED_MASS_COLOR)
        this.setStrokeStyle(EJECTED_MASS_STROKE_WIDTH, EJECTED_MASS_STROKE_COLOR, 0.8)
        this.setDepth(EJECTED_MASS_DEPTH)
        this.setActive(false).setVisible(false)
        scene.physics.add.existing(this)
        const body = this.body as Phaser.Physics.Arcade.Body
        body.setCircle(this.radius)
        body.moves = true
        body.setAllowGravity(false)
        body.setDrag(EJECT_DRAG)
        body.enable = false
    }
    activate(x: number, y: number, directionX: number, directionY: number, now: number) {
        this.setPosition(x, y)
        this.setActive(true).setVisible(true)
        this.activatedAt = now
        const body = this.body as Phaser.Physics.Arcade.Body
        body.reset(x, y)
        body.enable = true
        body.setVelocity(directionX * EJECT_LAUNCH_SPEED, directionY * EJECT_LAUNCH_SPEED)
    }
    deactivate() {
        this.setActive(false).setVisible(false)
        const body = this.body as Phaser.Physics.Arcade.Body
        body.enable = false
        body.setVelocity(0, 0)
    }
}
