import Phaser from 'phaser'
import { CAMERA_BACKGROUND_COLOR, CAMERA_FOLLOW_LERP, DEFAULT_PLAYER_NAME, EJECT_EAT_DELAY_MS, FOOD_CULL_INTERVAL, SCENE_KEY, SPAWN_MARGIN, WORLD_SIZE } from '../constants'
import { Player } from '../objects/player'
import type { EjectedMass } from '../objects/ejected-mass'
import type { PlayerCell } from '../objects/player-cell'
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
    private readonly heldKeys = new Set<string>()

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

        for (const cell of this.player.cells) {
            this.physics.add.overlap(cell, this.foods, (cellObject, foodObject) => {
                const food = foodObject as Food
                if (!food.active) return
                ;(cellObject as PlayerCell).addMass(food.mass)
                this.foods.recycle(food)
            })
        }

        this.physics.add.overlap(
            this.player.cells,
            this.player.ejectedMasses,
            (cellObject, massObject) => {
                const mass = massObject as EjectedMass
                if (!mass.active || this.time.now - mass.activatedAt < EJECT_EAT_DELAY_MS) return
                ;(cellObject as PlayerCell).addMass(mass.mass)
                mass.deactivate()
            }
        )

        camera.startFollow(this.player.cameraFocus, false, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP)
        this.foods.cull(camera.worldView)

        this.input.on('pointermove', this.markPointer, this)
        this.input.on('pointerdown', this.markPointer, this)

        const keyboard = this.input.keyboard
        if (keyboard) {
            // Si se pierde el foco con una tecla presionada no llega el keyup.
            this.game.events.on(Phaser.Core.Events.BLUR, this.releaseKeys, this)
            this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
                this.game.events.off(Phaser.Core.Events.BLUR, this.releaseKeys, this)
            })

            this.registerOneShotKey('SPACE', () => {
                const aim = this.getAim()
                this.player.split(aim.x, aim.y)
            })
            this.registerOneShotKey('W', () => {
                const aim = this.getAim()
                this.player.eject(this.time.now, aim.x, aim.y)
            })
        }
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

        this.player.update()

        if (++this.cullFrame % FOOD_CULL_INTERVAL === 0) {
            this.foods.cull(this.cameras.main.worldView)
        }
    }

    private markPointer() {
        this.hasPointerInput = true
    }

    /** Registra una acción de un solo disparo por pulsación, sin repeticiones. */
    private registerOneShotKey(key: string, action: () => void) {
        const keyboard = this.input.keyboard
        if (!keyboard) return

        keyboard.addCapture(key)
        keyboard.on(`keydown-${key}`, (event: KeyboardEvent) => {
            if (event.repeat || this.heldKeys.has(key)) return
            this.heldKeys.add(key)
            action()
        }, this)
        keyboard.on(`keyup-${key}`, () => this.heldKeys.delete(key), this)
    }

    private releaseKeys() {
        this.heldKeys.clear()
    }

    /** Dirección de split y expulsión: el cursor si ya se movió, o hacia arriba por defecto. */
    private getAim(): Phaser.Math.Vector2 {
        if (!this.hasPointerInput) {
            return this.pointerWorld.set(this.player.cameraFocus.x, this.player.cameraFocus.y - 100)
        }
        return this.cameras.main.getWorldPoint(
            this.input.activePointer.x,
            this.input.activePointer.y,
            this.pointerWorld
        )
    }
}
