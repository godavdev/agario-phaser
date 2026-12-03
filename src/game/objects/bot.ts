import Phaser from 'phaser'
import {
    ACTOR_EAT_MASS_RATIO,
    BOT_DANGER_DISTANCE,
    BOT_SPLIT_COOLDOWN_MS,
    BOT_SPLIT_RANGE,
    BOT_THINK_INTERVAL_MS,
    SPLIT_MIN_MASS,
    WORLD_SIZE,
} from '../constants'
import type { Food } from './food'
import { Actor } from './actor'

const MAX_FOOD_TARGET_DISTANCE = 900
const BOT_EJECTED_MASS_CAPACITY = 0

/** Actor local autónomo: busca comida, huye de actores mayores y deambula si no encuentra objetivos. */
export class BotActor extends Actor {
    private thinkElapsed = 0
    private splitCooldown = 0
    private readonly wanderTarget = new Phaser.Math.Vector2()
    private hasWanderTarget = false

    constructor(scene: Phaser.Scene, x: number, y: number, name: string, color: number) {
        super(scene, x, y, name, color, BOT_EJECTED_MASS_CAPACITY)
    }

    /** Se invoca desde el update de escena, sin depender de que el actor esté en cámara. */
    updateAI(delta: number, foods: Food[], actors: Actor[]) {
        this.splitCooldown = Math.max(0, this.splitCooldown - delta)
        this.thinkElapsed += delta
        if (this.thinkElapsed < BOT_THINK_INTERVAL_MS) return
        this.thinkElapsed %= BOT_THINK_INTERVAL_MS

        const focus = this.cameraFocus
        const ownMass = this.cells.reduce(
            (largest, cell) => cell.active ? Math.max(largest, cell.currentMass) : largest,
            0
        )
        if (ownMass <= 0) return

        let nearestThreat: { x: number; y: number; distance: number } | undefined

        for (const actor of actors) {
            if (actor === this) continue
            for (const cell of actor.cells) {
                if (!cell.active || cell.currentMass < ownMass * 1.35) continue
                const distance = Phaser.Math.Distance.Between(focus.x, focus.y, cell.x, cell.y)
                if (distance < BOT_DANGER_DISTANCE && (!nearestThreat || distance < nearestThreat.distance)) {
                    nearestThreat = { x: cell.x, y: cell.y, distance }
                }
            }
        }

        if (nearestThreat) {
            const dx = focus.x - nearestThreat.x
            const dy = focus.y - nearestThreat.y
            const length = Math.hypot(dx, dy) || 1
            this.hasWanderTarget = false
            this.setTarget(
                Phaser.Math.Clamp(focus.x + dx / length * BOT_DANGER_DISTANCE, 0, WORLD_SIZE),
                Phaser.Math.Clamp(focus.y + dy / length * BOT_DANGER_DISTANCE, 0, WORLD_SIZE)
            )
            return
        }

        let nearestPrey: { cell: Actor['cells'][number]; distance: number } | undefined
        if (this.splitCooldown === 0) {
            for (const actor of actors) {
                if (actor === this) continue
                for (const cell of actor.cells) {
                    if (!cell.active || !this.cells.some(ownCell =>
                        ownCell.active &&
                        ownCell.currentMass >= SPLIT_MIN_MASS &&
                        ownCell.currentMass / 2 >= cell.currentMass * ACTOR_EAT_MASS_RATIO
                    )) continue

                    const distance = Phaser.Math.Distance.Between(focus.x, focus.y, cell.x, cell.y)
                    if (distance < BOT_SPLIT_RANGE && (!nearestPrey || distance < nearestPrey.distance)) {
                        nearestPrey = { cell, distance }
                    }
                }
            }
        }

        if (nearestPrey) {
            this.split(nearestPrey.cell.x, nearestPrey.cell.y)
            this.splitCooldown = BOT_SPLIT_COOLDOWN_MS
            this.setTarget(nearestPrey.cell.x, nearestPrey.cell.y)
            return
        }

        let nearestFood: Food | undefined
        let nearestFoodDistance = MAX_FOOD_TARGET_DISTANCE
        for (const food of foods) {
            if (!food.active) continue
            const distance = Phaser.Math.Distance.Between(focus.x, focus.y, food.x, food.y)
            if (distance < nearestFoodDistance) {
                nearestFood = food
                nearestFoodDistance = distance
            }
        }

        if (nearestFood) {
            this.hasWanderTarget = false
            this.setTarget(nearestFood.x, nearestFood.y)
            return
        }

        // Conserva el rumbo entre decisiones para no cambiar de dirección cada medio segundo.
        if (!this.hasWanderTarget || Phaser.Math.Distance.Between(
            focus.x,
            focus.y,
            this.wanderTarget.x,
            this.wanderTarget.y
        ) < 150) {
            this.wanderTarget.set(
                Phaser.Math.Between(160, WORLD_SIZE - 160),
                Phaser.Math.Between(160, WORLD_SIZE - 160)
            )
            this.hasWanderTarget = true
        }
        this.setTarget(this.wanderTarget.x, this.wanderTarget.y)
    }
}
