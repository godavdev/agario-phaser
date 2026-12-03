import Phaser from 'phaser'
import {
    ACTOR_EAT_MASS_RATIO,
    ACTOR_RESPAWN_DELAY_MS,
    BOT_COUNT,
    CAMERA_BACKGROUND_COLOR,
    CAMERA_FOLLOW_LERP,
    DEFAULT_ACTOR_NAME,
    EJECT_EAT_DELAY_MS,
    FOOD_CULL_INTERVAL,
    FOOD_COLORS,
    RANDOM_NAMES,
    SCENE_KEY,
    SPAWN_MARGIN,
    WORLD_SIZE,
} from '../constants'
import { Actor } from '../objects/actor'
import { ActorCell } from '../objects/actor-cell'
import { BotActor } from '../objects/bot'
import type { EjectedMass } from '../objects/ejected-mass'
import { GridBackground } from '../objects/grid-background'
import { FoodGroup } from '../objects/food-group'
import type { Food } from '../objects/food'
interface SceneInit {
    actorName?: string
}
export class GameScene extends Phaser.Scene {
    private actorName = DEFAULT_ACTOR_NAME
    private humanActor!: Actor
    private actors: Actor[] = []
    private bots: BotActor[] = []
    private actorCells: ActorCell[] = []
    private readonly actorByCell = new Map<ActorCell, Actor>()
    private ejectedMasses: EjectedMass[] = []
    private readonly respawnTimers = new Map<Actor, number>()
    private hasPointerInput = false
    private foods!: FoodGroup
    private cullFrame = 0
    private readonly heldKeys = new Set<string>()
    private pointerWorld = new Phaser.Math.Vector2()
    private lastUpdateTime = 0

    constructor() {
        super({ key: SCENE_KEY })
    }
    init(data: SceneInit) {
        this.actorName = data?.actorName?.trim() || DEFAULT_ACTOR_NAME
    }
    create() {
        const camera = this.cameras.main
        camera.setBackgroundColor(CAMERA_BACKGROUND_COLOR)
        camera.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE)
        this.add.existing(new GridBackground(this))
        this.foods = new FoodGroup(this)
        const spawnX = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
        const spawnY = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
        this.humanActor = new Actor(this, spawnX, spawnY, this.actorName)
        this.actors = [this.humanActor]
        this.bots = Array.from({ length: BOT_COUNT }, (_, index) => {
            const x = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
            const y = Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
            const name = RANDOM_NAMES[index % RANDOM_NAMES.length]
            const color = FOOD_COLORS[(index + 1) % FOOD_COLORS.length]
            return new BotActor(this, x, y, `${name} (Bot)`, color)
        })
        this.actors.push(...this.bots)
        this.actorCells = this.actors.flatMap(actor => actor.cells)
        for (const actor of this.actors) {
            for (const cell of actor.cells) this.actorByCell.set(cell, actor)
        }
        this.ejectedMasses = this.actors.flatMap(actor => actor.ejectedMasses)
        this.physics.add.overlap(this.actorCells, this.foods, (cellObject, foodObject) => {
            const food = foodObject as Food
            if (!food.active) return
                ; (cellObject as ActorCell).addMass(food.mass)
            this.foods.recycle(food)
        })
        this.physics.add.overlap(
            this.actorCells,
            this.ejectedMasses,
            (cellObject, massObject) => {
                const mass = massObject as EjectedMass
                if (!mass.active || this.time.now - mass.activatedAt < EJECT_EAT_DELAY_MS) return
                    ; (cellObject as ActorCell).addMass(mass.mass)
                mass.deactivate()
            }
        )
        this.physics.add.overlap(
            this.actorCells,
            this.actorCells,
            (firstObject, secondObject) => {
                const firstCell = firstObject as ActorCell
                const secondCell = secondObject as ActorCell
                if (this.canEat(firstCell, secondCell)) {
                    this.actorByCell.get(firstCell)?.consumeCell(firstCell, secondCell)
                } else if (this.canEat(secondCell, firstCell)) {
                    this.actorByCell.get(secondCell)?.consumeCell(secondCell, firstCell)
                }
            },
            (firstObject, secondObject) => {
                const firstCell = firstObject as ActorCell
                const secondCell = secondObject as ActorCell
                return firstCell !== secondCell &&
                    this.actorByCell.get(firstCell) !== this.actorByCell.get(secondCell) &&
                    (this.canEat(firstCell, secondCell) || this.canEat(secondCell, firstCell))
            }
        )
        camera.startFollow(this.humanActor.cameraFocus, false, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP)
        this.foods.cull(camera.worldView)
        this.input.on('pointermove', this.markPointer, this)
        this.input.on('pointerdown', this.markPointer, this)
        const keyboard = this.input.keyboard
        if (keyboard) {
            this.game.events.on(Phaser.Core.Events.BLUR, this.releaseKeys, this)
            this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
                this.game.events.off(Phaser.Core.Events.BLUR, this.releaseKeys, this)
            })
            this.registerOneShotKey('SPACE', () => {
                const aim = this.getAim()
                this.humanActor.split(aim.x, aim.y)
            })
            this.registerOneShotKey('W', () => {
                const aim = this.getAim()
                this.humanActor.eject(this.time.now, aim.x, aim.y)
            })
        }
    }
    update(_time: number, delta: number) {
        if (this.hasPointerInput) {
            this.cameras.main.getWorldPoint(
                this.input.activePointer.x,
                this.input.activePointer.y,
                this.pointerWorld
            )
            this.humanActor.setTarget(this.pointerWorld.x, this.pointerWorld.y)
        }
        for (const bot of this.bots) {
            bot.updateAI(delta, this.foods.getChildren() as Food[], this.actors)
        }
        for (const actor of this.actors) actor.update()
        this.updateRespawns(delta)
        if (++this.cullFrame % FOOD_CULL_INTERVAL === 0) {
            this.foods.cull(this.cameras.main.worldView)
        }
        if (this.lastUpdateTime === 0) {
            this.lastUpdateTime = this.time.now

        }

        if (this.time.now - this.lastUpdateTime >= 3000) {
            const scoreboard = this.actors
                .filter(actor => actor.isAlive)
                .map(actor => ({
                    name: actor.name,
                    score: actor.cells.filter(cell => cell.active).reduce((total, cell) => total + (cell.active ? cell.currentMass : 0), 0)
                }))
            this.game.events.emit('scoreboardUpdate', scoreboard)
            this.lastUpdateTime = this.time.now
        }


    }
    private canEat(predator: ActorCell, prey: ActorCell) {
        if (!predator.active || !prey.active) return false
        if (predator.currentMass < prey.currentMass * ACTOR_EAT_MASS_RATIO) return false
        const distance = Phaser.Math.Distance.Between(predator.x, predator.y, prey.x, prey.y)
        return distance <= predator.radius - prey.radius * 0.25
    }
    private updateRespawns(delta: number) {
        for (const actor of this.actors) {
            if (actor.isAlive) {
                this.respawnTimers.delete(actor)
                continue
            }
            const remaining = (this.respawnTimers.get(actor) ?? ACTOR_RESPAWN_DELAY_MS) - delta
            if (remaining > 0) {
                this.respawnTimers.set(actor, remaining)
                continue
            }
            actor.respawn(
                Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN),
                Phaser.Math.Between(SPAWN_MARGIN, WORLD_SIZE - SPAWN_MARGIN)
            )
            this.respawnTimers.delete(actor)
        }
    }
    private markPointer() {
        this.hasPointerInput = true
    }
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
    private getAim(): Phaser.Math.Vector2 {
        if (!this.hasPointerInput) {
            return this.pointerWorld.set(this.humanActor.cameraFocus.x, this.humanActor.cameraFocus.y - 100)
        }
        return this.cameras.main.getWorldPoint(
            this.input.activePointer.x,
            this.input.activePointer.y,
            this.pointerWorld
        )
    }
}
