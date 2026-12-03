import Phaser from 'phaser'
import { FOOD_COLORS, FOOD_DEPTH, FOOD_MAX_MASS, FOOD_MIN_MASS, massToRadius } from '../constants'

export class Food extends Phaser.GameObjects.Arc {
    mass = FOOD_MIN_MASS

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, massToRadius(FOOD_MIN_MASS), 0, 360, false, FOOD_COLORS[0])
        this.setDepth(FOOD_DEPTH)
        this.randomize()
    }

    /** Renueva masa, color y radio cada vez que la comida vuelve a aparecer. */
    randomize() {
        this.mass = Phaser.Math.Between(FOOD_MIN_MASS, FOOD_MAX_MASS)
        const color = FOOD_COLORS[Phaser.Math.Between(0, FOOD_COLORS.length - 1)]
        const radius = massToRadius(this.mass)

        this.setRadius(radius)
        this.setFillStyle(color)

        // El cuerpo se crea después en el Group; en la reciclada ya existe.
        const body = this.body as Phaser.Physics.Arcade.Body | undefined
        if (body) body.setCircle(radius)
    }
}
