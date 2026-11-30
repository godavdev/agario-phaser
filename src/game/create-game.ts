import Phaser from 'phaser';
import { CAMERA_BACKGROUND_COLOR, CANVAS_AUTO_ROUND, DISABLE_CONTEXT_MENU, GAME_HEIGHT, GAME_WIDTH, RENDER_ANTIALIAS, SHOW_BANNER } from './constants';

export const createGame = (parent: HTMLElement, playerName: string): Phaser.Game => {

    const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        parent,
        backgroundColor: CAMERA_BACKGROUND_COLOR,
        banner: SHOW_BANNER,
        scale: {
            mode: Phaser.Scale.RESIZE,
            width: GAME_WIDTH,
            height: GAME_HEIGHT,
            autoRound: CANVAS_AUTO_ROUND,
        },
        render: {
            antialias: RENDER_ANTIALIAS,
        },
        disableContextMenu: DISABLE_CONTEXT_MENU,
        scene: [],
        callbacks: {
            postBoot: (game) => {
                game.scene.add('GameScene',, true, { playerName })
            }
        }
    };

}


