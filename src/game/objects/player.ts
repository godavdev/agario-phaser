import Phaser from 'phaser'
import { PLAYER_COLOR, PLAYER_DEPTH, PLAYER_HIGHLIGHT_ALPHA, PLAYER_HIGHLIGHT_COLOR, PLAYER_HIGHLIGHT_OFFSET_X, PLAYER_HIGHLIGHT_OFFSET_Y, PLAYER_HIGHLIGHT_RADIUS, PLAYER_LABEL_COLOR, PLAYER_LABEL_FONT_FAMILY, PLAYER_LABEL_FONT_SIZE, PLAYER_LABEL_STROKE_COLOR, PLAYER_LABEL_STROKE_WIDTH, PLAYER_RADIUS, PLAYER_STROKE_ALPHA, PLAYER_STROKE_COLOR, PLAYER_STROKE_WIDTH } from '../constants'

export class Player extends Phaser.GameObjects.Container {
    private vx = 0
    private vy = 0

    constructor(scene: Phaser.Scene, x: number, y: number, name: string) {
        super(scene, x, y)

        const body = scene.add.circle(0, 0, PLAYER_RADIUS, PLAYER_COLOR)
        body.setStrokeStyle(PLAYER_STROKE_WIDTH, PLAYER_STROKE_COLOR, PLAYER_STROKE_ALPHA)
        const highlight = scene.add.circle(PLAYER_HIGHLIGHT_OFFSET_X, PLAYER_HIGHLIGHT_OFFSET_Y, PLAYER_HIGHLIGHT_RADIUS, PLAYER_HIGHLIGHT_COLOR, PLAYER_HIGHLIGHT_ALPHA)
        const label = scene.add.text(0, 0, name, {
            fontFamily: PLAYER_LABEL_FONT_FAMILY,
            fontSize: PLAYER_LABEL_FONT_SIZE,
            color: PLAYER_LABEL_COLOR,
            stroke: PLAYER_LABEL_STROKE_COLOR,
            strokeThickness: PLAYER_LABEL_STROKE_WIDTH,
        }).setOrigin(0.5)

        this.add([body, highlight, label])
        this.setDepth(PLAYER_DEPTH)
    }


}