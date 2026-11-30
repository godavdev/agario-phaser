import Phaser from 'phaser';

export const createGame = (parent: HTMLElement, playerName: string): Phaser.Game => {

    const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        parent,
        scale:{
            mode: Phaser.Scale.RESIZE,
        }
    }


}