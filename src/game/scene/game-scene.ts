import Phaser from 'phaser'
import { CAMERA_BACKGROUND_COLOR, CAMERA_FOLLOW_LERP, DEFAULT_PLAYER_NAME, FOOD_CULL_INTERVAL, SCENE_KEY, SPAWN_MARGIN, WORLD_SIZE } from '../constants'
import { Player } from '../objects/player'
import { GridBackground } from '../objects/grid-background'
import { FoodGroup } from '../objects/food-group'
import type { Food } from '../objects/food'

interface SceneInit {
    playerName?: string
}

export class GameScene extends Phaser.Scene {
    private playerName = DEFAULT_PLAYER_NAME
    private player!: Player
    private hasPointerInput = false
    private foods!: FoodGroup
    private cullFrame = 0

    private pointerWorld = new Phaser.Math.Vector2()

    constructor() {
        super({ key: SCENE_KEY })
    }

    init(data: SceneInit) {
        this.playerName = data?.playerName?.trim() || DEFAULT_PLAYER_NAME
    }

    create() {
        const camera = this.cameras.main
        camera.setBackgroundColor(CAMERA_BACKGROUND_COLOR)
        camera.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE)

        this.add.existing(new GridBackground(this))
        this.foods = new FoodGroup(this)

        const spawnX = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
        const spawnY = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
        this.player = new Player(this, spawnX, spawnY, this.playerName)
        this.add.existing(this.player)
        camera.startFollow(this.player, false, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP)

        this.physics.add.overlap(this.player, this.foods, (_player, food) => {
            if (!(food as Food).active) return
            this.player.addMass((food as Food).mass)
            this.foods.recycle(food as Food)
        })

        this.foods.cull(camera.worldView)

        this.input.on('pointermove', this.markPointer, this)
        this.input.on('pointerdown', this.markPointer, this)
    }

    update(_time: number, _delta: number) {
        if (this.hasPointerInput) {
            this.cameras.main.getWorldPoint(
                this.input.activePointer.x,
                this.input.activePointer.y,
                this.pointerWorld
            )
            this.player.setTarget(this.pointerWorld.x, this.pointerWorld.y)
        }

        if (++this.cullFrame % FOOD_CULL_INTERVAL === 0) {
            this.foods.cull(this.cameras.main.worldView)
        }
    }

    private markPointer() {
        this.hasPointerInput = true
    }
}
