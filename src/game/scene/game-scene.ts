import Phaser from 'phaser'
import { DEFAULT_PLAYER_NAME } from '../constants'
import type { Player } from '../objects/player'

interface SceneInit {
    playerName: string
}

export class GameScene extends Phaser.Scene {
    private playerName = DEFAULT_PLAYER_NAME
    private player!: Player
    private hasPointerInput = false

    private target = new Phaser.Math.Vector2()
    private pointerWorldPos = new Phaser.Math.Vector2()

    constructor() {
        super({ key: 'GameScene' })
    }

    init() { }

    create() { }

    update(_time: number, delta: number) {

    }

}