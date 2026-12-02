import Phaser from 'phaser'
import { CAMERA_BACKGROUND_COLOR, CAMERA_FOLLOW_LERP, DEFAULT_PLAYER_NAME, MAX_DELTA_MS, POINTER_COUNT, SCENE_KEY, SPAWN_MARGIN, WORLD_SIZE } from '../constants'
import { Player } from '../objects/player'
import { GridBackground } from '../objects/grid-background'

interface SceneInit {
    playerName: string
}

export class GameScene extends Phaser.Scene {
    private playerName = DEFAULT_PLAYER_NAME
    private player!: Player
    private hasPointerInput = false

    private target = new Phaser.Math.Vector2()
    private pointerWorld = new Phaser.Math.Vector2()

    constructor() {
        super({ key: SCENE_KEY })
    }

    init(data: SceneInit) {
        const name = data.playerName.trim()
        this.playerName = name
    }

    create() {
        const camera = this.cameras.main
        camera.setBackgroundColor(CAMERA_BACKGROUND_COLOR)
        camera.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE)

        this.add.existing(new GridBackground(this))

        const spawnX = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
        const spawnY = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
        this.player = new Player(this, spawnX, spawnY, this.playerName)
        this.add.existing(this.player)
        camera.startFollow(this.player, false, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP)

        this.input.addPointer(POINTER_COUNT)
        this.input.on('pointermove', this.markPointer, this)
        this.input.on('pointerdown', this.markPointer, this)
    }

    update(_time: number, delta: number) {

        const dt = Math.min(delta, MAX_DELTA_MS) / 1000

        if (this.hasPointerInput) {
            this.cameras.main.getWorldPoint(
                this.input.activePointer.x,
                this.input.activePointer.y,
                this.pointerWorld
            )
            this.target.copy(this.pointerWorld)
        }
        else {
            this.target.set(this.player.x, this.player.y)
        }

        this.player.update(dt, this.target.x, this.target.y)

    }

    private markPointer() {
        this.hasPointerInput = true
    }

}