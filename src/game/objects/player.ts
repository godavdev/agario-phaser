import Phaser from 'phaser'
import {
    CELL_MERGE_DISTANCE_FACTOR,
    EJECT_MASS,
    EJECT_MIN_CELL_MASS,
    EJECT_SPAWN_GAP,
    MAX_EJECTED_MASSES,
    PLAYER_MAX_CELLS,
    PLAYER_START_MASS,
    SPLIT_LAUNCH_SPEED,
    SPLIT_MIN_MASS,
    SPLIT_SPAWN_GAP,
} from '../constants'
import { EjectedMass } from './ejected-mass'
import { PlayerCell } from './player-cell'

/** Gestiona las células del jugador: split, fusión y centro de masa para la cámara. */
export class Player {
    /** Todas las células, incluidas las que están en la reserva. La escena registra aquí los overlaps. */
    readonly cells: PlayerCell[] = []
    private readonly ejectedPool: EjectedMass[] = []
    private nextEjectedIndex = 0
    private readonly focus = new Phaser.Math.Vector2()
    private readonly target = new Phaser.Math.Vector2()

    constructor(scene: Phaser.Scene, x: number, y: number, name: string) {
        this.target.set(x, y)
        for (let i = 0; i < PLAYER_MAX_CELLS; i++) {
            const cell = new PlayerCell(scene, x, y, name)
            cell.deactivate()
            scene.add.existing(cell)
            this.cells.push(cell)
        }
        this.cells[0].activate(x, y, PLAYER_START_MASS, x, y)

        for (let i = 0; i < MAX_EJECTED_MASSES; i++) {
            const mass = new EjectedMass(scene)
            scene.add.existing(mass)
            this.ejectedPool.push(mass)
        }

        this.updateFocus()
    }

    /** Centro de masa del jugador: el punto que debe seguir la cámara. */
    get cameraFocus() {
        return this.focus
    }

    /** Todas las piezas expulsadas, activas o en reserva. La escena registra aquí el overlap. */
    get ejectedMasses(): EjectedMass[] {
        return this.ejectedPool
    }

    setTarget(x: number, y: number) {
        this.target.set(x, y)
        for (const cell of this.cells) {
            if (cell.active) cell.setTarget(x, y)
        }
    }

    /** Divide cada célula con masa suficiente y lanza la nueva mitad hacia el punto indicado. */
    split(aimX: number, aimY: number) {
        // Las hijas se sacan de la reserva de este mismo array: hay que congelar
        // qué células se van a dividir ANTES de activar ninguna, o el bucle
        // podría alcanzar una hija recién creada y dividirla otra vez.
        const cellsToSplit = this.cells.filter(cell => cell.active && cell.currentMass >= SPLIT_MIN_MASS)
        let freeCells = PLAYER_MAX_CELLS - this.activeCells
        if (cellsToSplit.length === 0 || freeCells === 0) return

        for (const cell of cellsToSplit) {
            if (freeCells === 0) break

            const newCell = this.cells.find(candidate => !candidate.active)
            if (!newCell) break

            const dx = aimX - cell.x
            const dy = aimY - cell.y
            const length = Math.hypot(dx, dy)
            const directionX = length > 0 ? dx / length : 0
            const directionY = length > 0 ? dy / length : -1

            const mass = cell.halveMass()
            newCell.activate(
                cell.x + directionX * SPLIT_SPAWN_GAP,
                cell.y + directionY * SPLIT_SPAWN_GAP,
                mass,
                this.target.x,
                this.target.y
            )
            newCell.launch(directionX, directionY, SPLIT_LAUNCH_SPEED)
            freeCells--
        }
    }

    /** Expulsa una pieza de masa fija desde cada célula, lanzada hacia el punto indicado. */
    eject(now: number, aimX: number, aimY: number) {
        for (const cell of this.cells) {
            if (!cell.active || cell.currentMass < EJECT_MIN_CELL_MASS) continue

            const dx = aimX - cell.x
            const dy = aimY - cell.y
            const length = Math.hypot(dx, dy)
            const directionX = length > 0 ? dx / length : 0
            const directionY = length > 0 ? dy / length : -1

            // Reserva circular: si se llena, se reutiliza la pieza más antigua.
            const mass = this.ejectedPool[this.nextEjectedIndex]
            this.nextEjectedIndex = (this.nextEjectedIndex + 1) % MAX_EJECTED_MASSES

            cell.removeMass(EJECT_MASS)
            const distance = cell.radius + mass.radius + EJECT_SPAWN_GAP
            mass.activate(
                cell.x + directionX * distance,
                cell.y + directionY * distance,
                directionX,
                directionY,
                now
            )
        }
    }

    update() {
        this.resolveCellCollisions()
        this.mergeCells()
        this.updateFocus()
    }

    private get activeCells() {
        return this.cells.reduce((count, cell) => count + (cell.active ? 1 : 0), 0)
    }

    /**
     * Mientras alguna de las dos células siga en cooldown se empujan para no superponerse.
     * Cuando ambas pueden fusionarse se permite la superposición y `mergeCells` las absorbe.
     */
    private resolveCellCollisions() {
        for (let i = 0; i < this.cells.length; i++) {
            const a = this.cells[i]
            if (!a.active) continue

            for (let j = i + 1; j < this.cells.length; j++) {
                const b = this.cells[j]
                if (!b.active || (a.canMerge && b.canMerge)) continue

                const dx = b.x - a.x
                const dy = b.y - a.y
                const minDistance = a.radius + b.radius
                const distance = Math.hypot(dx, dy)
                if (distance >= minDistance) continue

                const nx = distance > 0 ? dx / distance : 1
                const ny = distance > 0 ? dy / distance : 0
                const overlap = minDistance - distance
                const totalMass = a.currentMass + b.currentMass
                if (totalMass <= 0) continue

                // La célula más ligera se mueve más, de modo que el centro de masa se conserva.
                const aShare = (b.currentMass / totalMass) * overlap
                const bShare = (a.currentMass / totalMass) * overlap
                a.translate(-nx * aShare, -ny * aShare)
                b.translate(nx * bShare, ny * bShare)
            }
        }
    }

    private mergeCells() {
        for (let i = 0; i < this.cells.length; i++) {
            const a = this.cells[i]
            if (!a.active || !a.canMerge) continue

            for (let j = i + 1; j < this.cells.length; j++) {
                const b = this.cells[j]
                if (!b.active || !b.canMerge) continue

                const distance = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y)
                if (distance > Math.max(a.radius, b.radius) * CELL_MERGE_DISTANCE_FACTOR) continue

                const keeper = a.currentMass >= b.currentMass ? a : b
                const absorbed = keeper === a ? b : a
                keeper.addMass(absorbed.currentMass)
                absorbed.deactivate()

                if (absorbed === a) break
            }
        }
    }

    private updateFocus() {
        let totalMass = 0
        let x = 0
        let y = 0

        for (const cell of this.cells) {
            if (!cell.active) continue
            const mass = cell.currentMass
            totalMass += mass
            x += cell.x * mass
            y += cell.y * mass
        }

        if (totalMass > 0) {
            this.focus.set(x / totalMass, y / totalMass)
        }
    }
}
