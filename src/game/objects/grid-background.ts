import { BACKGROUND_COLOR, BACKGROUND_DEPTH, BORDER_COLOR, BORDER_LINE_ALPHA, BORDER_LINE_WIDTH, GRID_COLOR, GRID_LINE_ALPHA, GRID_LINE_WIDTH, GRID_SIZE, WORLD_SIZE } from "../constants"
import Phaser from "phaser"

export class GridBackground extends Phaser.GameObjects.Container {
    constructor(scene: Phaser.Scene) {
        super(scene, 0, 0)

        const graphics = scene.add.graphics()
        graphics.fillStyle(BACKGROUND_COLOR, 1)
        graphics.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE)

        graphics.lineStyle(GRID_LINE_WIDTH, GRID_COLOR, GRID_LINE_ALPHA)
        for (let x = 0; x <= WORLD_SIZE; x += GRID_SIZE) {
            graphics.lineBetween(x, 0, x, WORLD_SIZE)
        }
        for (let y = 0; y <= WORLD_SIZE; y += GRID_SIZE) {
            graphics.lineBetween(0, y, WORLD_SIZE, y)
        }

        graphics.lineStyle(BORDER_LINE_WIDTH, BORDER_COLOR, BORDER_LINE_ALPHA)
        graphics.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE)

        this.add(graphics)
        this.setDepth(BACKGROUND_DEPTH)

    }


}